"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { IPhone } from "@/components/device/iphone";
import { DeviceScreen, hasShots, screenLabel, type DeviceProject } from "@/components/device/screens";
import { deviceAspect } from "@/lib/device";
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
  const real = hasShots(project);
  // Side devices only with a full set — real screenshots and wireframes are never mixed.
  const sides = !real || project.shots!.length >= 3;
  const aspect = deviceAspect(project);
  const kind = real ? "screenshot" : "illustrative";

  return (
    <div ref={ref} className="relative flex items-center justify-center gap-3 py-6 sm:gap-5">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${project.accent} 18%, transparent), transparent)` }}
      />
      {sides ? (
        <motion.div style={{ y: y1 }} className="hidden sm:block">
          <IPhone width="clamp(130px, 13vw, 190px)" screenAspect={aspect} label={`${project.name} — ${screenLabel(project, 1)}, ${kind}`}>
            <DeviceScreen project={project} index={1} />
          </IPhone>
        </motion.div>
      ) : null}
      <motion.div style={{ y: y2 }} className="z-10">
        <IPhone width="clamp(210px, 17vw, 260px)" interactive glow={project.accent} screenAspect={aspect} label={`${project.name} — swipeable ${real ? "screenshots" : "illustrative screens"}`}>
          <SwipeableScreens project={project} />
        </IPhone>
      </motion.div>
      {sides ? (
        <motion.div style={{ y: y3 }} className="hidden sm:block">
          <IPhone width="clamp(130px, 13vw, 190px)" screenAspect={aspect} label={`${project.name} — ${screenLabel(project, 2)}, ${kind}`}>
            <DeviceScreen project={project} index={2} appearance="light" />
          </IPhone>
        </motion.div>
      ) : null}
    </div>
  );
}
