"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

// Roughly the shape of a real answer, so the swap to text isn't a jolt.
const bars = [
  "h-7 w-36",
  "mt-5 h-4 w-full",
  "mt-3 h-4 w-11/12",
  "mt-3 h-4 w-3/5",
  "mt-10 h-7 w-56",
  "mt-5 h-4 w-10/12",
  "mt-3 h-4 w-full",
  "mt-3 h-4 w-8/12",
  "mt-6 h-32 w-full rounded-lg",
];

const messages = [
  { afterMs: 0, text: "Reading your code…" },
  { afterMs: 5_000, text: "Thinking it through…" },
  { afterMs: 15_000, text: "Still working. Trickier code takes longer." },
];

/**
 * The first words can take a while: a local model has to load, and Claude thinks
 * before it writes. A message that changes shows the app hasn't frozen, without inventing a progress figure.
 */
export function LoadingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = messages.map(({ afterMs }, index) =>
      setTimeout(() => setStep(index), afterMs),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <>
      <p className="mb-6 flex items-center gap-2.5 text-sm text-muted-foreground">
        <span className="size-2 animate-pulse rounded-full bg-brand-violet" />
        {messages[step].text}
      </p>
      <div aria-hidden="true">
        {bars.map((size, index) => (
          <div
            key={index}
            className={cn(
              "animate-shimmer rounded-md bg-muted bg-[linear-gradient(100deg,transparent_30%,var(--accent)_45%,color-mix(in_srgb,var(--brand-violet)_25%,var(--accent))_50%,var(--accent)_55%,transparent_70%)] bg-size-[200%_100%]",
              size,
            )}
          />
        ))}
      </div>
    </>
  );
}
