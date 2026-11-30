"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Any CSS width (e.g. 300 or "min(290px, 50vw)"); height follows the 19.5:9 aspect ratio. */
  width?: number | string;
  /** Pointer-driven perspective tilt (mouse only; disabled for reduced motion). */
  interactive?: boolean;
  /** Accessible description of what the screen shows. */
  label: string;
  className?: string;
  glow?: string;
  /**
   * Width ÷ height of a real screenshot shown on screen. The frame adapts so the screenshot fills
   * the display exactly — never cropped or stretched. Omitted: the default 9:19.5 proportion.
   */
  screenAspect?: number;
};

/** Screen inset is 3.3cqi on each side, so the frame is 6.6cqi larger than the display. */
const frameAspect = (screen?: number) => (screen ? 100 / (93.4 / screen + 6.6) : 9 / 19.5);

/**
 * Generic modern smartphone frame drawn entirely in CSS — not Apple device artwork.
 * Sized with container-query units, so every detail scales with whatever width it is given.
 */
export function IPhone({
  children,
  width = 300,
  interactive = false,
  label,
  className = "",
  glow,
  screenAspect,
}: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), spring);
  const sheen = useTransform(
    rotateY,
    [-14, 14],
    [
      "linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.16) 80%, transparent 95%)",
      "linear-gradient(115deg, transparent 5%, rgb(255 255 255 / 0.16) 20%, transparent 70%)",
    ],
  );
  const tilt = interactive && !reduce;

  return (
    <div
      ref={ref}
      className={`relative [container-type:inline-size] [perspective:1400px] ${className}`}
      style={{ width, aspectRatio: frameAspect(screenAspect) }}
      onPointerMove={(e) => {
        if (!tilt || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {glow ? (
        <div
          aria-hidden
          className="absolute -inset-x-[60%] -inset-y-[15%] -z-10 transition-[background] duration-700"
          style={{
            background: `radial-gradient(closest-side, color-mix(in srgb, ${glow} 38%, transparent), transparent)`,
          }}
        />
      ) : null}
      <motion.figure
        role="img"
        aria-label={label}
        className="relative h-full w-full [transform-style:preserve-3d]"
        style={tilt ? { rotateX, rotateY } : undefined}
      >
        {/* Frame band */}
        <div
          className="absolute inset-0 rounded-[17cqi]"
          style={{
            background:
              "linear-gradient(145deg, var(--device-edge), var(--device-frame) 30%, var(--device-frame) 70%, var(--device-edge))",
            boxShadow:
              "var(--shadow-device), inset 0 0 0 1px rgb(255 255 255 / 0.08)",
          }}
        />
        {/* Side buttons */}
        <span
          aria-hidden
          className="absolute -left-[0.7cqi] top-[18%] h-[6%] w-[1cqi] rounded-l bg-[var(--device-edge)]"
        />
        <span
          aria-hidden
          className="absolute -left-[0.7cqi] top-[27%] h-[10%] w-[1cqi] rounded-l bg-[var(--device-edge)]"
        />
        <span
          aria-hidden
          className="absolute -right-[0.7cqi] top-[24%] h-[13%] w-[1cqi] rounded-r bg-[var(--device-edge)]"
        />
        {/* Screen */}
        <div className="absolute inset-[3.3cqi] overflow-hidden rounded-[13.7cqi] bg-black">
          <div className="absolute inset-0 overflow-hidden text-[3.4cqi]">
            {children}
          </div>
          {/* Island only on tall, modern displays; older 16:9 screenshots have no cut-out. */}
          {!screenAspect || screenAspect < 0.5 ? (
            <div
              aria-hidden
              className="absolute top-[3cqi] left-1/2 z-20 h-[8.5cqi] w-[30cqi] -translate-x-1/2 rounded-full bg-black"
            />
          ) : null}
          {tilt ? (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-30 mix-blend-soft-light"
              style={{ background: sheen }}
            />
          ) : null}
        </div>
      </motion.figure>
    </div>
  );
}
