import "server-only";

import { readLines } from "@/lib/read-lines";
import { buildSystemPrompt, buildUserMessage } from "@/lib/server/prompts";
import { ProviderError, type StartExplanation } from "@/lib/server/provider";
import type { ExplainEvent } from "@/types/explain";

const DEFAULT_MODEL = "qwen3.5:9b";
// An address and not "localhost", which some systems look up as IPv6 first.
const DEFAULT_URL = "http://127.0.0.1:11434";

/**
 * How many tokens the model can hold at once: our prompt, the code and its answer.
 * Ollama's default on most laptops is 4,096. Past that it silently drops the
 * start of the text, so a long snippet would lose its instructions.
 */
const CONTEXT_TOKENS = 16_384;
/** Stops an answer that never ends, which small models sometimes produce. */
const MAX_ANSWER_TOKENS = 6_000;

/** The parts we use of each line that Ollama streams back. */
interface OllamaChunk {
  message?: { content?: string };
  done?: boolean;
  done_reason?: string;
  error?: string;
}

/** Explains code with a model running on this computer, through the Ollama app. */
export const startOllama: StartExplanation = async (request, signal) => {
  const model = process.env.OLLAMA_MODEL || DEFAULT_MODEL;
  const url = new URL("/api/chat", process.env.OLLAMA_URL || DEFAULT_URL);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: buildSystemPrompt(request) },
        { role: "user", content: buildUserMessage(request) },
      ],
      // Thinking first gives slightly better answers, but on a laptop it can
      // mean minutes of waiting before the first word.
      think: false,
      options: {
        num_ctx: CONTEXT_TOKENS,
        num_predict: MAX_ANSWER_TOKENS,
        // Low, because explaining code calls for accuracy more than variety.
        temperature: 0.2,
      },
    }),
    // When the visitor presses Stop, this makes the model stop working too.
    signal,
  }).catch((error: unknown) => {
    console.error("[ollama]", error);
    throw new ProviderError(503, notRunningMessage());
  });

  if (!response.ok || !response.body) {
    console.error("[ollama]", response.status, await response.text());
    throw response.status === 404
      ? new ProviderError(
          503,
          `The AI model isn’t downloaded yet. Run “ollama pull ${model}” in a terminal, then try again.`,
        )
      : new ProviderError(502, "Ollama had a problem. Please try again.");
  }

  return toExplainEvents(response.body);
};

/** Translates Ollama's stream into the few events our UI needs. */
async function* toExplainEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<ExplainEvent> {
  try {
    for await (const line of readLines(body)) {
      const chunk = JSON.parse(line) as OllamaChunk;
      if (chunk.error) throw new Error(chunk.error);
      if (chunk.message?.content) {
        yield { type: "text", text: chunk.message.content };
      }
      if (chunk.done) {
        yield chunk.done_reason === "length"
          ? partial(
              "The answer was too long and got cut off. Try a shorter snippet.",
            )
          : { type: "done" };
        return;
      }
    }
  } catch (error) {
    console.error("[ollama]", error);
  }
  // Either something broke, or the stream closed without saying it was done.
  yield partial("The answer stopped early. Please try again.");
}

function partial(message: string): ExplainEvent {
  return { type: "error", message, discard: false };
}

function notRunningMessage(): string {
  // Vercel sets this variable. There is no Ollama on its servers, so telling a
  // visitor to open an app would make no sense.
  return process.env.VERCEL
    ? "Explanations are off on this public demo, because Lucid’s AI runs on the developer’s own computer."
    : "Lucid can’t reach Ollama. Open the Ollama app, then try again.";
}
