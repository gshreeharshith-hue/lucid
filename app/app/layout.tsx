import Link from "next/link";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/lib/site";

// A slim, full-width header leaves as much room as possible for the editor.
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-4 glass sm:px-6">
        <Link
          href="/"
          aria-label={`${site.name} home`}
          className="flex w-fit rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="flex flex-1 flex-col outline-none"
      >
        {children}
      </main>
      <Toaster />
    </>
  );
}
