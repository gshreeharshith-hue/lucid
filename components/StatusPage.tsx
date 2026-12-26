import Link from "next/link";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";

interface StatusPageProps {
  title: string;
  message: string;
  /** Extra buttons, shown before the link home. */
  children?: ReactNode;
}

/** The centred layout shared by the "not found" and "something broke" pages. */
export function StatusPage({ title, message, children }: StatusPageProps) {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center outline-none"
    >
      <LogoMark className="size-14 drop-shadow-[0_0_24px_var(--glow)]" />
      <h1 className="mt-8 font-display text-5xl tracking-tight text-balance">
        {title}
      </h1>
      <p className="mt-4 max-w-md text-pretty text-muted-foreground">
        {message}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {children}
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  );
}
