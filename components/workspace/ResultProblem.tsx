import { CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ResultProblemProps {
  message: string;
  onRetry: () => void;
}

/** Fills the panel when a request failed and there is no text to show. */
export function FailedState({ message, onRetry }: ResultProblemProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center py-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert aria-hidden="true" className="size-6" />
      </span>
      <h3 className="mt-5 font-display text-3xl tracking-tight">
        That didn’t work
      </h3>
      <p className="mt-2 max-w-sm text-sm text-pretty text-muted-foreground">
        {message}
      </p>
      <Button variant="outline" onClick={onRetry} className="mt-6">
        <RotateCw data-icon="inline-start" /> Try again
      </Button>
    </div>
  );
}

/** Sits under an answer that ended early, so it isn't mistaken for a full one. */
export function IncompleteNotice({ message, onRetry }: ResultProblemProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/25 bg-warning/10 py-2.5 pr-2.5 pl-4 text-sm">
      <p>
        <strong className="font-medium">Incomplete answer.</strong> {message}
      </p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RotateCw data-icon="inline-start" /> Try again
      </Button>
    </div>
  );
}
