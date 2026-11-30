"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("@/lib/motion-features").then((m) => m.default);

/**
 * Motion features load asynchronously after first paint (`m.*` components render immediately and
 * start animating once features arrive). `strict` throws if a full `motion.*` component slips back in.
 * Motion skips transform/layout animations when the user prefers reduced motion.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
