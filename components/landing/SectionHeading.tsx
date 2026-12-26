import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/Reveal";

interface SectionHeadingProps {
  /** Wrap the accent words in <em> to give them the brand italic + gradient. */
  title: ReactNode;
  description: string;
}

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <h2 className="font-display text-5xl leading-[1.1] tracking-tight text-balance sm:text-6xl [&_em]:text-gradient [&_em]:pr-1.5">
        {title}
      </h2>
      <p className="mt-4 text-lg text-pretty text-muted-foreground">
        {description}
      </p>
    </Reveal>
  );
}
