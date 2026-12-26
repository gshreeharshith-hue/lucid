import "server-only";

import { startClaude } from "@/lib/server/claude";
import { startOllama } from "@/lib/server/ollama";
import type { StartExplanation } from "@/lib/server/provider";

/**
 * Starts an explanation with the service chosen by LUCID_PROVIDER. Ollama is the
 * default because it's free and needs no account. Claude needs a paid API key.
 */
export const startExplanation: StartExplanation =
  process.env.LUCID_PROVIDER === "claude" ? startClaude : startOllama;
