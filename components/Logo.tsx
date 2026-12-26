import { useId } from "react";

import { cn } from "@/lib/utils";

interface LogoMarkProps {
  className?: string;
  /** Set when the mark stands alone. Leave out when text beside it names the brand. */
  title?: string;
}

/**
 * The mark reads as `</>`: a rounded-square lens holds the two brackets, and the
 * slash is a beam of light that enters narrow at the top and widens as it leaves,
 * like code becoming clear.
 */
export function LogoMark({ className, title }: LogoMarkProps) {
  // SVG gradients are referenced by id, and ids are global to the page. A unique
  // prefix stops the navbar and footer logos from sharing (and breaking) one.
  const id = useId();
  const lensId = `${id}-lens`;
  const beamId = `${id}-beam`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-8 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient
          id={lensId}
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8B5CF6" />
          <stop offset="0.5" stopColor="#6366F1" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient
          id={beamId}
          x1="19.5"
          y1="1"
          x2="12.5"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill={`url(#${lensId})`}
      />
      <path d="M19 1h1l-5.5 30h-4z" fill={`url(#${beamId})`} />
      <path
        d="M11 10.5 6 16l5 5.5M21 10.5l5 5.5-5 5.5"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "icon") {
    return <LogoMark title="Lucid" className={className} />;
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[1.75rem] leading-none tracking-tight">
        Lucid
      </span>
    </span>
  );
}
