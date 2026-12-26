// Makes the build fail if a client component ever imports this file, so the API
// key can't end up in the browser by accident.
import "server-only";

import Anthropic from "@anthropic-ai/sdk";

import { buildSystemPrompt, buildUserMessage } from "@/lib/server/prompts";
import { ProviderError, type StartExplanation } from "@/lib/server/provider";
import type { ExplainEvent, ExplainRequest } from "@/types/explain";

const DEFAULT_MODEL = "claude-opus-5-6";
/**
 * The most one answer can cost, counting the model's thinking. Answers normally
 * finish well below this, so it's a safety net and not a target length.
 */
const MAX_TOKENS = 16_000;

/** Reads ANTHROPIC_API_KEY from the environment. Retries brief failures itself. */
const client = new Anthropic();

/** Explains code with Claude, through Anthropic's paid API. */
export const startClaude: StartExplanation = async (request, signal) => {
  try {
    return toExplainEvents(await openClaudeStream(request, signal));
  } catch (error) {
    throw describeError(error);
  }
};

/**
 * Settles once Claude accepts or rejects the request, so problems such as a bad
 * key are thrown here, before anything has been streamed.
 */
function openClaudeStream(request: ExplainRequest, signal: AbortSignal) {
  return client.beta.messages.create(
    {
      model: process.env.CLAUDE_MODEL || DEFAULT_MODEL,
      max_tokens: MAX_TOKENS,
      // How hard the model thinks before answering. Higher is slower and dearer.
      output_config: { effort: "medium" },
      system: buildSystemPrompt(request),
      messages: [{ role: "user", content: buildUserMessage(request) }],
      stream: true,
      // Safety filters sometimes decline harmless code, such as a security
      // exercise. This lets another Claude model answer in the same request.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal },
  );
}

type ClaudeStream = Awaited<ReturnType<typeof openClaudeStream>>;

/** Translates Claude's detailed stream into the few events our UI needs. */
async function* toExplainEvents(
  stream: ClaudeStream,
): AsyncGenerator<ExplainEvent> {
  let stopReason: string | null = null;

  try {
    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        yield { type: "text", text: event.delta.text };
      } else if (event.type === "message_delta") {
        stopReason = event.delta.stop_reason;
      }
    }
  } catch (error) {
    yield {
      type: "error",
      message: describeError(error).message,
      discard: false,
    };
    return;
  }

  // A stream that ends without an exception hasn't necessarily gone well.
  switch (stopReason) {
    case "end_turn":
      yield { type: "done" };
      break;
    case "refusal":
      yield {
        type: "error",
        message:
          "Claude declined to explain this code. Try a different snippet.",
        discard: true,
      };
      break;
    case "max_tokens":
      yield {
        type: "error",
        message:
          "The answer was too long and got cut off. Try a shorter snippet.",
        discard: false,
      };
      break;
    default:
      yield {
        type: "error",
        message: "The answer stopped early. Please try again.",
        discard: false,
      };
  }
}

const OWNER_MUST_FIX =
  "Lucid’s connection to Claude needs attention from the site owner.";

/**
 * Maps an SDK error to something safe and useful to show. The original goes to
 * the server log only, since it can contain account details.
 */
function describeError(error: unknown): ProviderError {
  console.error("[explain]", error);

  if (error instanceof Anthropic.CredentialsError) {
    // Setup steps help the developer, but mean nothing to a visitor.
    return new ProviderError(
      503,
      process.env.NODE_ENV === "development"
        ? "Lucid isn’t connected to Claude yet. Add ANTHROPIC_API_KEY to .env.local and restart the server."
        : OWNER_MUST_FIX,
    );
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new ProviderError(
      502,
      "Couldn’t reach Claude. Please try again in a moment.",
    );
  }
  if (error instanceof Anthropic.APIError) {
    // Checked by type, not status: an error in the middle of a stream has a type
    // but no useful status, because the response had already started as a 200.
    switch (error.type) {
      case "authentication_error":
      case "permission_error":
      case "billing_error":
      case "not_found_error":
        // The visitor can't fix these, so don't tell them to try again.
        return new ProviderError(503, OWNER_MUST_FIX);
      case "rate_limit_error":
      case "overloaded_error":
        return new ProviderError(
          503,
          "Claude is busy right now. Please try again in a minute.",
        );
    }
  }
  return new ProviderError(502, "Something went wrong. Please try again.");
}
