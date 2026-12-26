import { cn } from "@/lib/utils";

/** Matches inline code that is only a Big-O term, such as `O(n log n)`. */
export const BIG_O = /^O\(.+\)$/;

const good = "border-success/25 bg-success/10 text-success";
const fair = "border-warning/25 bg-warning/10 text-warning";
const poor = "border-destructive/25 bg-destructive/10 text-destructive";

function toneFor(value: string): string {
  const inner = value.slice(2, -1).replace(/\s/g, "").toLowerCase();
  if (["1", "logn", "n", "√n", "n+m", "m+n"].includes(inner)) return good;
  if (/^n\*?logn$/.test(inner)) return fair;
  // Powers, exponentials and factorials.
  if (/[²³⁴ⁿ^!]|\*\*|n\*?[nm]/.test(inner)) return poor;
  return "bg-muted text-foreground";
}

export function ComplexityBadge({ value }: { value: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-md border px-2 py-0.5 font-mono text-[0.8125rem] whitespace-nowrap",
        toneFor(value),
      )}
    >
      {value}
    </span>
  );
}
