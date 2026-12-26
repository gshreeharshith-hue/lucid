import {
  ClipboardPaste,
  Lightbulb,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/SectionHeading";
import { DrawLine, Reveal } from "@/components/motion/Reveal";

interface Step {
  icon: LucideIcon;
  title: string;
  description: string;
}

const steps: readonly Step[] = [
  {
    icon: ClipboardPaste,
    title: "Paste",
    description:
      "Drop in any snippet. The language is detected for you, or you can set it yourself.",
  },
  {
    icon: SlidersHorizontal,
    title: "Choose level",
    description:
      "Beginner, intermediate or expert. Then pick what you want to know.",
  },
  {
    icon: Lightbulb,
    title: "Understand",
    description:
      "Read the explanation as it streams in, then copy it or save it as Markdown.",
  },
];

const STEP_DELAY = 0.35;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-5xl px-6 py-24">
      <SectionHeading
        title={
          <>
            From confusing to <em>clear.</em>
          </>
        }
        description="Three steps, and no setup."
      />
      <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
        {steps.map(({ icon: Icon, title, description }, index) => (
          <li key={title} className="relative">
            {/* Joins this step to the next: down the left side on mobile, across
                the row on desktop. Offsets start and stop at the 56px circles. */}
            {index < steps.length - 1 && (
              <DrawLine
                delay={index * STEP_DELAY + 0.2}
                className="absolute top-14 -bottom-12 left-7 w-px bg-linear-to-b from-brand-violet to-brand-cyan md:top-7 md:right-auto md:bottom-auto md:left-[calc(50%+1.75rem)] md:h-px md:w-[calc(100%-1.5rem)] md:bg-linear-to-r"
              />
            )}
            <Reveal
              delay={index * STEP_DELAY}
              className="flex gap-5 md:flex-col md:items-center md:text-center"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-full border border-brand-violet/40 bg-card">
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-6 text-link"
                />
              </span>
              <div className="pt-1 md:pt-2">
                <h3 className="font-display text-3xl tracking-tight">
                  {title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-pretty text-muted-foreground">
                  {description}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
