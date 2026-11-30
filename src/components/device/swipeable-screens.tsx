"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useState } from "react";
import { DeviceScreen, hasShots, screenCount, screenLabel, type DeviceProject } from "./screens";

/**
 * Drag/swipe, arrow keys or the dot controls switch screens: the project's real screenshots when
 * authorised ones exist, otherwise its illustrative wireframes.
 */
export function SwipeableScreens({
  project,
  appearance = "dark",
  index: controlled,
  onIndexChange,
}: {
  project: DeviceProject;
  appearance?: "dark" | "light";
  index?: number;
  onIndexChange?: (i: number) => void;
}) {
  const [internal, setInternal] = useState(0);
  const index = controlled ?? internal;
  const reduce = useReducedMotion();
  const count = screenCount(project);
  const real = hasShots(project);
  const set = (i: number) => {
    const n = (i + count) % count;
    setInternal(n);
    onIndexChange?.(n);
  };

  return (
    <div
      className="relative h-full w-full touch-pan-y"
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${project.name} ${real ? "screenshots" : "illustrative screens"}.${count > 1 ? " Use left and right arrow keys to switch." : ""}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") set(index + 1);
        if (e.key === "ArrowLeft") set(index - 1);
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={`${project.slug}-${index}`}
          className="absolute inset-0"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
          transition={{
            duration: reduce ? 0.01 : 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
          drag={reduce || count < 2 ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) set(index + 1);
            else if (info.offset.x > 50) set(index - 1);
          }}
          aria-roledescription="slide"
          aria-label={`${screenLabel(project, index)} (${index + 1} of ${count})`}
        >
          <DeviceScreen project={project} index={index} appearance={appearance} eager={index === 0} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function ScreenDots({
  project,
  index,
  onChange,
  className = "",
}: {
  project: DeviceProject;
  index: number;
  onChange: (i: number) => void;
  className?: string;
}) {
  const count = screenCount(project);
  if (count < 2) return null;
  return (
    <div className={`flex items-center justify-center gap-1 ${className}`}>
      {Array.from({ length: count }, (_, i) => screenLabel(project, i)).map((label, i) => (
        <button
          key={`${label}-${i}`}
          type="button"
          onClick={() => onChange(i)}
          aria-label={`Show ${label}`}
          aria-current={i === index}
          className="grid size-6 place-items-center"
        >
          <span
            className="block h-1.5 rounded-full transition-all duration-300"
            style={{
              width: i === index ? 18 : 6,
              background: i === index ? project.accent : "var(--line-strong)",
            }}
          />
        </button>
      ))}
    </div>
  );
}
