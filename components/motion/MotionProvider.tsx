"use client";

import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * - LazyMotion + `m` components ship only the animation features we use, instead
 *   of everything (drag, layout...) that the full `motion` component bundles.
 *   `strict` throws if someone uses `motion.*` by mistake and undoes the saving.
 * - reducedMotion="user" drops movement for people who ask their OS for less of
 *   it, leaving only gentle fades.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
