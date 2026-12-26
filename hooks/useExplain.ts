"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { toast } from "sonner";

import { ExplainError, streamExplanation } from "@/lib/explain-client";
import type { ExplainRequest } from "@/types/explain";

/**
 * idle      nothing to show yet
 * loading   request sent, no text back yet (skeleton)
 * streaming text is arriving
 * done      finished; `notice` says why if the answer is only partial
 * failed    ended with nothing to show
 *
 * Tying the data to the status like this makes impossible combinations, such as
 * "streaming with no request", impossible to write.
 */
export type ExplainState =
  | { status: "idle" }
  | {
      status: "loading" | "streaming";
      request: ExplainRequest;
      markdown: string;
    }
  | {
      status: "done";
      request: ExplainRequest;
      markdown: string;
      notice: string | null;
    }
  | {
      status: "failed";
      request: ExplainRequest;
      message: string;
      isDemoLimit: boolean;
    };

type Action =
  | { type: "start"; request: ExplainRequest }
  | { type: "chunk"; text: string }
  | { type: "finish" }
  | { type: "stop" }
  | { type: "fail"; message: string; discard: boolean; isDemoLimit: boolean }
  | { type: "show"; request: ExplainRequest; markdown: string };

function reducer(state: ExplainState, action: Action): ExplainState {
  switch (action.type) {
    case "start":
      return { status: "loading", request: action.request, markdown: "" };
    case "show":
      return {
        status: "done",
        request: action.request,
        markdown: action.markdown,
        notice: null,
      };
  }

  // Everything below only makes sense while an answer is on its way.
  if (state.status !== "loading" && state.status !== "streaming") return state;
  const { request, markdown } = state;

  switch (action.type) {
    case "chunk":
      return {
        status: "streaming",
        request,
        markdown: markdown + action.text,
      };
    case "finish":
      return { status: "done", request, markdown, notice: null };
    case "stop":
      // Stopped before any text arrived: go back to the empty state.
      return markdown
        ? {
            status: "done",
            request,
            markdown,
            notice: "You stopped this answer.",
          }
        : { status: "idle" };
    case "fail":
      // Half an answer is usually still useful, so keep it unless told not to.
      return markdown && !action.discard
        ? { status: "done", request, markdown, notice: action.message }
        : {
            status: "failed",
            request,
            message: action.message,
            isDemoLimit: action.isDemoLimit,
          };
  }
}

export function useExplain() {
  const [state, dispatch] = useReducer(reducer, { status: "idle" });
  // Lets us cancel the request in flight. It's a ref, not state, because
  // changing it should never cause a re-render.
  const controllerRef = useRef<AbortController | null>(null);

  /** Resolves with the full answer, or null if it was stopped or went wrong. */
  const start = useCallback(
    async (request: ExplainRequest): Promise<string | null> => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      dispatch({ type: "start", request });

      let markdown = "";
      try {
        for await (const text of streamExplanation(
          request,
          controller.signal,
        )) {
          markdown += text;
          dispatch({ type: "chunk", text });
        }
        if (!markdown) throw new ExplainError("The answer came back empty.");
        dispatch({ type: "finish" });
        return markdown;
      } catch (error) {
        // An abort is deliberate: stop() or a newer request already took over.
        if (controller.signal.aborted) return null;

        const known = error instanceof ExplainError ? error : null;
        const message =
          known?.message ?? "Something went wrong. Please try again.";
        const isDemoLimit = known?.isDemoLimit ?? false;
        dispatch({
          type: "fail",
          message,
          discard: known?.discard ?? false,
          isDemoLimit,
        });
        // Expected on the public demo, and the panel already explains it.
        if (isDemoLimit) return null;
        // The panel keeps the message on screen. The toast is for people who are
        // looking elsewhere, and it's what screen readers announce. The shared id
        // replaces the last error instead of stacking a second one.
        toast.error(message, { id: "explain-error" });
        return null;
      }
    },
    [],
  );

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    dispatch({ type: "stop" });
  }, []);

  /** Shows an answer we already have, such as one from the history. */
  const show = useCallback((request: ExplainRequest, markdown: string) => {
    controllerRef.current?.abort();
    dispatch({ type: "show", request, markdown });
  }, []);

  // Don't keep streaming, and paying for tokens, after leaving the page.
  useEffect(() => stop, [stop]);

  return { state, start, stop, show };
}
