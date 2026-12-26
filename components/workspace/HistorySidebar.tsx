"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode, RefObject } from "react";

import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface HistorySidebarProps {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What gets keyboard focus after closing. */
  returnFocusRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Wide screens have room for a column beside the editor. Anything narrower gets
 * a drawer over the page. Radix's Dialog gives the drawer what a modal needs:
 * focus stays inside and Escape closes it.
 */
export function HistorySidebar({
  id,
  open,
  onOpenChange,
  returnFocusRef,
  children,
}: HistorySidebarProps) {
  // Must match the `xl:` classes on the grid in Workspace.
  const isWide = useMediaQuery("(min-width: 1280px)");

  function returnFocus() {
    returnFocusRef.current?.focus({ preventScroll: true });
  }

  if (isWide) {
    if (!open) return null;
    return (
      <aside
        id={id}
        aria-labelledby="history-title"
        className="flex min-h-0 animate-in flex-col overflow-hidden rounded-xl border glass duration-200 fade-in slide-in-from-left-4"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b pr-3 pl-5">
          <h2 id="history-title" className="text-sm font-medium">
            History
          </h2>
          <CloseButton
            onClick={() => {
              onOpenChange(false);
              returnFocus();
            }}
          />
        </div>
        {children}
      </aside>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-open:animate-in data-open:fade-in data-closed:animate-out data-closed:fade-out" />
        <Dialog.Content
          id={id}
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus();
          }}
          // The Undo toast sits outside the drawer, and using it shouldn't close it.
          onInteractOutside={(event) => {
            const target = event.target as Element | null;
            if (target?.closest("[data-sonner-toaster]"))
              event.preventDefault();
          }}
          className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r bg-popover text-popover-foreground outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b pr-3 pl-5">
            <Dialog.Title className="text-sm font-medium">History</Dialog.Title>
            <Dialog.Close asChild>
              <CloseButton />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CloseButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Close history"
      {...props}
    >
      <X />
    </Button>
  );
}
