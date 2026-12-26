import { parseExplainRequest } from "@/lib/parse-request";
import { startExplanation } from "@/lib/server/ai";
import { ProviderError } from "@/lib/server/provider";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import type { ExplainErrorBody, ExplainEvent } from "@/types/explain";

/** Seconds the host may keep this route running. Long answers take a while. */
export const maxDuration = 300;

/** Far above any valid request, so an oversized body is refused before reading it. */
const MAX_BODY_BYTES = 100_000;

export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return errorResponse(413, "That’s too much text.");
  }

  // Invalid JSON becomes null, which fails validation like any other bad body.
  const body: unknown = await request.json().catch(() => null);
  const parsed = parseExplainRequest(body);
  if (!parsed.ok) return errorResponse(400, parsed.message);

  // Checked after validation, so that a mistake doesn't use up an attempt.
  const limit = checkRateLimit(getClientIp(request.headers));
  if (!limit.allowed) {
    const minutes = Math.ceil(limit.retryAfterSeconds / 60);
    return errorResponse(
      429,
      `You’ve reached the limit for now. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  try {
    // request.signal fires when the visitor presses Stop or closes the tab.
    // Passing it on makes the AI stop too, so it never writes for nobody.
    const events = await startExplanation(parsed.request, request.signal);

    return new Response(toByteStream(events), {
      headers: {
        // Newline-delimited JSON: one ExplainEvent per line.
        "Content-Type": "application/x-ndjson; charset=utf-8",
        // no-transform stops compression, which would hold back small chunks.
        "Cache-Control": "no-store, no-transform",
      },
    });
  } catch (error) {
    if (error instanceof ProviderError) {
      const { status, message, isDemoLimit } = error;
      return Response.json(
        { error: message, isDemoLimit } satisfies ExplainErrorBody,
        { status },
      );
    }
    console.error("[explain]", error);
    return errorResponse(500, "Something went wrong. Please try again.");
  }
}

/**
 * Turns events into a response body. pull() runs only when the network is ready
 * for more, so a slow connection slows the reading instead of filling memory.
 */
function toByteStream(
  events: AsyncGenerator<ExplainEvent>,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
    async cancel() {
      await events.return(undefined);
    },
  });
}

function errorResponse(
  status: number,
  error: string,
  headers?: Record<string, string>,
): Response {
  return Response.json({ error } satisfies ExplainErrorBody, {
    status,
    headers,
  });
}
