import "server-only";

import { examples } from "@/lib/examples";
import { ProviderError, type StartExplanation } from "@/lib/server/provider";
import savedAnswers from "@/lib/server/samples.json";
import type { ExplainEvent, ExplainRequest } from "@/types/explain";

const answers: Partial<Record<string, string>> = savedAnswers;

/** Part of the answer itself, so it stays when the text is copied or saved. */
const LABEL =
  "> **Sample answer.** Live explanations are off on this public demo. Lucid’s AI wrote this one earlier, for a beginner. It was picked for accuracy, and live answers can contain mistakes.";

/**
 * Stands in for the AI on the public demo, where no model is running. The
 * built-in examples get answers saved from real runs, in samples.json, under
 * keys such as "find-pair/bugs". Any other code gets an honest "not here".
 */
export const startSample: StartExplanation = async (request, signal) => {
  const answer = findAnswer(request);
  if (!answer) {
    throw new ProviderError(
      503,
      "Lucid’s AI runs on the developer’s own computer, so this public demo can’t explain new code. Try one of these instead:",
      true,
    );
  }
  return stream(`${LABEL}\n\n${answer}`, signal);
};

function findAnswer({ code, mode, targetLanguage }: ExplainRequest) {
  const example = examples.find((item) => item.code.trimEnd() === code);
  const answer = example && answers[`${example.id}/${mode}`];
  if (!answer || mode !== "convert") return answer;
  // Each example was converted to one language only. Showing that answer to
  // someone who picked a different one would be wrong.
  return answer.includes(`\`\`\`${targetLanguage}\n`) ? answer : undefined;
}

/** Sends the text in small pieces, to show how a live answer arrives. */
async function* stream(
  text: string,
  signal: AbortSignal,
): AsyncGenerator<ExplainEvent> {
  for (const piece of text.match(/[\s\S]{1,24}/g) ?? []) {
    if (signal.aborted) return;
    yield { type: "text", text: piece };
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  yield { type: "done" };
}
