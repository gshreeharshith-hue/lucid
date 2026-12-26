"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";

// Fast start, soft landing. Reads as calm rather than bouncy.
const EASE_OUT = [0.21, 0.6, 0.35, 1] as const;

interface RevealProps {
  children?: ReactNode;
  className?: string;
  /** Seconds to wait. Give siblings increasing delays to stagger them. */
  delay?: number;
}

/**
 * Fades and slides content in the first time it scrolls into view.
 *
 * This is a client component, but whatever is passed as `children` can still be
 * a server component, so wrapping a section adds no JavaScript for its content.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  );
}

/**
 * A thin line that draws itself from its top-left corner. Scaling both axes lets
 * the same element work as a vertical line on mobile and a horizontal one on
 * desktop, because the 1px side is too thin for its scaling to be noticed.
 */
export function DrawLine({ className, delay = 0 }: RevealProps) {
  return (
    <m.div
      data-reveal
      aria-hidden="true"
      className={className}
      style={{ transformOrigin: "top left" }}
      initial={{ scale: 0 }}
      whileInView={{ scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    />
  );
}
