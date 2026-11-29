"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { IPhone } from "@/components/device/iphone";
import { ProjectScreen, screenLabels, type DeviceProject } from "@/components/device/screens";
import { SwipeableScreens } from "@/components/device/swipeable-screens";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Layered three-device composition with gentle parallax; the centre device is swipeable. */
export function PhoneSpread({ project }: { project: DeviceProject }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const r = (a: number) => (reduce ? 0 : a);
  const y1 = useTransform(scrollYProgress, [0, 1], [r(60), r(-60)]);
  const y2 = useTransform(scrollYProgress, [0, 1], [r(20), r(-20)]);
  const y3 = useTransform(scrollYProgress, [0, 1], [r(100), r(-100)]);
  const labels = screenLabels[project.domain];

  return (
    <div ref={ref} className="relative flex items-center justify-center gap-3 py-6 sm:gap-5">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${project.accent} 18%, transparent), transparent)` }}
      />
      <motion.div style={{ y: y1 }} className="hidden sm:block">
        <IPhone width="clamp(130px, 13vw, 190px)" label={`${project.name} — ${labels[1]}, illustrative`}>
          <ProjectScreen project={project} variant={1} />
        </IPhone>
      </motion.div>
      <motion.div style={{ y: y2 }} className="z-10">
        <IPhone width="clamp(210px, 17vw, 260px)" interactive glow={project.accent} label={`${project.name} — swipeable illustrative screens`}>
          <SwipeableScreens project={project} />
        </IPhone>
      </motion.div>
      <motion.div style={{ y: y3 }} className="hidden sm:block">
        <IPhone width="clamp(130px, 13vw, 190px)" label={`${project.name} — ${labels[2]}, illustrative`}>
          <ProjectScreen project={project} variant={2} appearance="light" />
        </IPhone>
      </motion.div>
    </div>
  );
}
