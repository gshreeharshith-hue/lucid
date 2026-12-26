import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Reveal className="relative overflow-hidden rounded-xl border px-6 py-20 text-center glass sm:py-24">
        {/* Echoes the page's top glow, rising from the bottom of the card. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_80%_at_50%_120%,var(--glow),transparent)]"
        />
        <h2 className="font-display text-5xl leading-[1.05] tracking-tight text-balance sm:text-7xl">
          See through <em className="text-gradient pr-2">your code.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-lg text-pretty text-muted-foreground">
          Paste your first snippet and read it like you wrote it. No sign-up
          needed.
        </p>
        <Button asChild variant="brand" size="lg" className="mt-10">
          <Link href="/app">
            Try it free <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}
