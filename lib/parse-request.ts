import { levels, MAX_CODE_LENGTH, modes } from "@/lib/explain-options";
import { languages } from "@/lib/languages";
import type { ExplainRequest } from "@/types/explain";

type ParseResult =
  { ok: true; request: ExplainRequest } | { ok: false; message: string };

/**
 * Turns an untrusted request body into an ExplainRequest.
 *
 * The browser already checks all of this, but anyone can call the API directly,
 * so the server can't rely on it. The body starts as `unknown`, which makes
 * TypeScript reject any field we use before checking it.
 */
export function parseExplainRequest(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null) {
    return fail("The request wasn’t valid.");
  }
  // Partial<Record<…, unknown>>: any field may be missing or the wrong type.
  const input = body as Partial<Record<keyof ExplainRequest, unknown>>;

  if (typeof input.code !== "string" || !input.code.trim()) {
    return fail("Paste some code first.");
  }
  // Only trim the end. Removing blank lines from the start would make the line
  // numbers in the explanation disagree with the ones in the editor.
  const code = input.code.trimEnd();
  if (code.length > MAX_CODE_LENGTH) {
    return fail(
      `That’s too long. The limit is ${MAX_CODE_LENGTH.toLocaleString("en-US")} characters.`,
    );
  }

  // find() returns the option from our own list, so its type is already Level or
  // Mode and no cast is needed.
  const level = levels.find((option) => option.value === input.level)?.value;
  const mode = modes.find((option) => option.value === input.mode)?.value;
  if (!level || !mode) return fail("Choose a valid level and mode.");

  // These two end up in the prompt, so only known language ids are allowed.
  const language = input.language ?? null;
  if (language !== null && !isLanguageId(language)) {
    return fail("That language isn’t supported.");
  }
  if (!isLanguageId(input.targetLanguage)) {
    return fail("Choose a language to convert to.");
  }

  return {
    ok: true,
    request: {
      code,
      language,
      level,
      mode,
      targetLanguage: input.targetLanguage,
    },
  };
}

function isLanguageId(value: unknown): value is string {
  return languages.some((language) => language.id === value);
}

function fail(message: string): ParseResult {
  return { ok: false, message };
}
