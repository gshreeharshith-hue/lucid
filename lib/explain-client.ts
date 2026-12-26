import { readLines } from "@/lib/read-lines";
import type {
  ExplainErrorBody,
  ExplainEvent,
  ExplainRequest,
} from "@/types/explain";

/** An error whose message was written for the user, so it's safe to show. */
export class ExplainError extends Error {
  constructor(
    message: string,
    /** True when the text received so far should be thrown away. */
    readonly discard = false,
    /** True when nothing broke: the public demo can't explain new code. */
    readonly isDemoLimit = false,
  ) {
    super(message);
    this.name = "ExplainError";
  }
}

/**
 * Calls POST /api/explain and yields the explanation as it arrives.
 *
 * We use fetch instead of the browser's built-in EventSource because EventSource
 * can only send GET requests, and the code has to go in a request body.
 */
export async function* streamExplanation(
  request: ExplainRequest,
  signal: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch("/api/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  }).catch((cause: unknown) => {
    if (signal.aborted) throw cause;
    throw new ExplainError(
      "Couldn’t reach Lucid. Check your connection and try again.",
    );
  });

  if (!response.ok || !response.body) {
    throw await readError(response);
  }

  for await (const line of readLines(response.body)) {
    // Our own server wrote this, in the shape of the same shared type.
    const event = JSON.parse(line) as ExplainEvent;
    switch (event.type) {
      case "text":
        yield event.text;
        break;
      case "error":
        throw new ExplainError(event.message, event.discard);
      case "done":
        return;
    }
  }
  // The stream closed without a "done" event, so part of the answer is missing.
  throw new ExplainError("The connection was lost. Please try again.");
}

async function readError(response: Response): Promise<ExplainError> {
  try {
    const body = (await response.json()) as Partial<ExplainErrorBody>;
    if (body.error)
      return new ExplainError(body.error, false, body.isDemoLimit);
  } catch {
    // Not JSON: probably an error page from the host, not from our route.
  }
  return new ExplainError("Something went wrong. Please try again.");
}
