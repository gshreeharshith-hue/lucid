import Link from "next/link";

import { GitHubIcon } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { MobileNav } from "@/components/MobileNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { navItems, site } from "@/lib/site";

export function Navbar() {
  return (
    <header className="sticky top-4 z-50 px-4">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-xl border pr-3 pl-4 glass md:grid md:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          aria-label={`${site.name} home`}
          className="flex w-fit rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Button
              key={item.href}
              asChild
              variant="ghost"
              className="text-muted-foreground"
            >
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </div>

        <div className="flex items-center justify-end gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
          >
            <a
              href={site.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="View source on GitHub"
            >
              <GitHubIcon />
            </a>
          </Button>
          <ThemeToggle />
          <MobileNav />
          {/* Very small phones have no room for it; the hero has the same button. */}
          <Button asChild variant="brand" className="ml-1 max-[359px]:hidden">
            <Link href="/app">Try it free</Link>
          </Button>
        </div>
      </nav>
    </header>
  );
}
