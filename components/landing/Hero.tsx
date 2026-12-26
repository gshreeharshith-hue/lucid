import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { HeroDemo } from "@/components/landing/HeroDemo";
import { Button } from "@/components/ui/button";

// The entrance uses plain CSS animations, not Framer Motion. CSS starts with the
// first paint; a JavaScript animation would leave the headline invisible until
// React had loaded.
const enter =
  "animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700";

export function Hero() {
  return (
    <section className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-20 pb-24 text-center sm:px-6 sm:pt-28">
      <h1
        className={`font-display text-6xl leading-[1.05] tracking-tight text-balance sm:text-7xl lg:text-8xl ${enter}`}
      >
        Understand any code,{" "}
        {/* Padding gives the italic overhang room: background-clip crops at the box edge. */}
        <em className="text-gradient pr-2">instantly.</em>
      </h1>
      <p
        className={`mt-6 max-w-xl text-lg text-pretty text-muted-foreground delay-100 ${enter}`}
      >
        Paste a snippet and get a clear, structured explanation, from a
        plain-English summary down to time complexity and hidden bugs.
      </p>
      <div
        className={`mt-10 flex flex-col gap-3 delay-200 sm:flex-row ${enter}`}
      >
        <Button asChild variant="brand" size="lg">
          <Link href="/app">
            Try it free <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/#how-it-works">See how it works</Link>
        </Button>
      </div>
      <div className={`mt-16 w-full delay-300 sm:mt-20 ${enter}`}>
        <HeroDemo />
      </div>
    </section>
  );
}
