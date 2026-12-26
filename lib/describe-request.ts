import { levels, modes } from "@/lib/explain-options";
import { getLanguageLabel } from "@/lib/languages";
import type { ExplainRequest } from "@/types/explain";

/** A short label for a request, such as "Python · Find Bugs · Beginner". */
export function describeRequest({
  mode,
  level,
  language,
  targetLanguage,
}: ExplainRequest): string {
  const parts = [
    modes.find((option) => option.value === mode)?.label,
    levels.find((option) => option.value === level)?.label,
  ];
  if (mode === "convert") parts[0] = `To ${getLanguageLabel(targetLanguage)}`;
  if (language) parts.unshift(getLanguageLabel(language));
  return parts.join(" · ");
}
