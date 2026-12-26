/**
 * Yields a streamed body line by line. Both Ollama and our own API send one JSON
 * object per line, so the server and the browser share this.
 *
 * Network chunks don't line up with our lines: one chunk can hold several lines,
 * or half of one. This keeps the unfinished end until the rest of it arrives.
 */
export async function* readLines(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      // stream: true handles a character whose bytes are split between chunks.
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      yield* lines;
    }
  } finally {
    // Runs however the loop ends, so the connection is never left open.
    await reader.cancel().catch(() => {});
  }
}
