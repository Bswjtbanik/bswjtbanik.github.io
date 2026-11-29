"use client";

import { MotionConfig } from "motion/react";

/** Motion skips transform/layout animations when the user prefers reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
