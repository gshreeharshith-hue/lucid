import "server-only";

import { startClaude } from "@/lib/server/claude";
import { startOllama } from "@/lib/server/ollama";
import type { StartExplanation } from "@/lib/server/provider";
import { startSample } from "@/lib/server/samples";

/**
 * Starts an explanation with the service chosen by LUCID_PROVIDER. Ollama is the
 * default because it's free and needs no account. Claude needs a paid API key.
 */
export const startExplanation: StartExplanation = chooseProvider();

function chooseProvider(): StartExplanation {
  if (process.env.LUCID_PROVIDER === "claude") return startClaude;
  // Vercel sets this variable. Its servers can't reach the Ollama on your own
  // computer, so the public site shows saved answers for the built-in examples.
  if (process.env.VERCEL) return startSample;
  return startOllama;
}
