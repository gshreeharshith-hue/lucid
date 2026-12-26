import type { ExplainEvent, ExplainRequest } from "@/types/explain";

/**
 * What the API route needs from an AI service. The route depends on this and not
 * on a particular service, so adding another one means writing one function.
 *
 * It settles once the service has accepted the request, and throws a
 * ProviderError if it doesn't. After that, problems arrive as "error" events,
 * because the response has already started.
 */
export type StartExplanation = (
  request: ExplainRequest,
  signal: AbortSignal,
) => Promise<AsyncGenerator<ExplainEvent>>;

/** A failure whose message was written for the visitor, so it's safe to show. */
export class ProviderError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** True when nothing broke: the public demo just can't explain new code. */
    readonly isDemoLimit = false,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}
