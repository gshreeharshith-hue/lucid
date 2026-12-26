import {
  ArrowLeftRight,
  ArrowRight,
  Bug,
  Gauge,
  GraduationCap,
  ListTree,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/landing/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  /** A tiny example of the output, so the card shows the feature, not just names it. */
  sample: ReactNode;
}

const features: readonly Feature[] = [
  {
    icon: ListTree,
    title: "Line-by-line explanation",
    description:
      "Walk through the code in order, with each block explained in plain language.",
    sample: (
      <>
        <code>need = target - n</code>
        <span className="text-muted-foreground">the other half</span>
      </>
    ),
  },
  {
    icon: Gauge,
    title: "Complexity analysis",
    description:
      "See the time and space cost, and the exact loop or call that causes it.",
    sample: (
      <>
        <span className="text-muted-foreground">Merge sort</span>
        <code className="text-warning">O(n log n)</code>
      </>
    ),
  },
  {
    icon: Bug,
    title: "Bug detection",
    description:
      "Catch off-by-one errors, missed edge cases and unsafe input early.",
    sample: (
      <>
        <code>range(len(a) + 1)</code>
        <span className="text-destructive">Off by one</span>
      </>
    ),
  },
  {
    icon: Zap,
    title: "Optimization tips",
    description:
      "Get a faster or cleaner version, with the trade-offs spelled out.",
    sample: (
      <Change
        from={<code className="text-destructive">O(n²)</code>}
        to={<code className="text-success">O(n)</code>}
      />
    ),
  },
  {
    icon: ArrowLeftRight,
    title: "Language conversion",
    description:
      "Move code to another language, written the way that language expects.",
    sample: <Change from="Python" to="Rust" />,
  },
  {
    icon: GraduationCap,
    title: "Beginner-to-expert levels",
    description: "The same code, explained at the depth you need today.",
    sample: (
      <>
        <span className="text-foreground">Beginner</span>
        <span className="text-muted-foreground">Intermediate</span>
        <span className="text-muted-foreground">Expert</span>
      </>
    ),
  },
];

function Change({ from, to }: { from: ReactNode; to: ReactNode }) {
  return (
    <span className="flex items-center gap-2.5">
      {from}
      <ArrowRight className="size-3.5 text-muted-foreground" aria-label="to" />
      {to}
    </span>
  );
}

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <SectionHeading
        title={
          <>
            Everything you’d ask <em>a senior engineer.</em>
          </>
        }
        description="Pick a mode and get a focused answer, always in the same clear structure."
      />
      <ul className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <li key={feature.title}>
            {/* Staggers within a row of three, so lower rows don't wait longer. */}
            <Reveal className="h-full" delay={(index % 3) * 0.08}>
              <FeatureCard feature={feature} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const { icon: Icon, title, description, sample } = feature;

  return (
    <article className="group flex h-full flex-col rounded-xl border p-6 glass transition duration-300 hover:-translate-y-1 hover:border-brand-violet/40 hover:shadow-xl hover:shadow-brand-violet/10">
      <Icon
        aria-hidden="true"
        strokeWidth={1.5}
        className="size-6 text-link transition-transform duration-300 group-hover:scale-110"
      />
      <h3 className="mt-5 font-medium">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-auto pt-6">
        <div className="flex h-10 items-center justify-between gap-3 rounded-lg border bg-background/60 px-3 text-xs whitespace-nowrap [&_code]:font-mono">
          {sample}
        </div>
      </div>
    </article>
  );
}
