export type Level = "beginner" | "intermediate" | "expert";

export type Mode = "explain" | "complexity" | "bugs" | "optimize" | "convert";

/** The JSON body of POST /api/explain: everything needed for one explanation. */
export interface ExplainRequest {
  code: string;
  /** Language id from lib/languages.ts, or null when it couldn't be detected. */
  language: string | null;
  level: Level;
  mode: Mode;
  /** Only used by "convert" mode. */
  targetLanguage: string;
}

/**
 * One line of the streamed response from POST /api/explain.
 *
 * Plain text would be simpler, but once streaming starts the HTTP status is
 * already sent as 200, so a later failure needs its own way to reach the user.
 * "done" matters too: without it, a dropped connection looks like a short answer.
 */
export type ExplainEvent =
  | { type: "text"; text: string }
  | { type: "done" }
  | {
      type: "error";
      message: string;
      /** True when the text already sent should be thrown away. */
      discard: boolean;
    };

/** The JSON body of every non-200 response from POST /api/explain. */
export interface ExplainErrorBody {
  error: string;
  /** Set when the public demo has no saved answer for this code. */
  isDemoLimit?: boolean;
}

/** A finished answer saved in the visitor's browser. */
export interface HistoryEntry {
  /** Milliseconds since 1970. Also identifies the entry. */
  createdAt: number;
  request: ExplainRequest;
  markdown: string;
}
