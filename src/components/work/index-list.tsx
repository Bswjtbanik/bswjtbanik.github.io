"use client";

import Link from "next/link";
import { AnimatePresence, m, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { C } from "@/components/content/claim";
import { IPhone } from "@/components/device/iphone";
import { AppIcon } from "@/components/device/app-icon";
import { DeviceScreen } from "@/components/device/screens";
import type { PublicProject } from "@/content/public";
import { deviceAspect, toDevice } from "@/lib/device";
import { categoryLabel, categoryOrder } from "@/lib/taxonomy";
import { isLongWord } from "@/lib/text";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Filter = PublicProject["category"] | "all";

/**
 * Editorial index of work (Concept C) with category filtering. On fine pointers a device preview
 * follows the cursor. Numbering stays tied to the full catalogue so it matches the case studies.
 */
export function IndexList({ projects, filterable = true }: { projects: PublicProject[]; filterable?: boolean }) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const [hover, setHover] = useState<number | null>(null);
  const counts = Object.fromEntries(categoryOrder.map((c) => [c, projects.filter((p) => p.category === c).length]));
  const filters: Filter[] = ["all", ...categoryOrder.filter((c) => counts[c] > 0)];
  // When some projects have icons, reserve the slot on every row so names stay aligned.
  const anyIcon = projects.some((p) => p.assets.icon);
  const shown = projects.map((p, i) => ({ p, i })).filter(({ p }) => filter === "all" || p.category === filter);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });

  return (
    <div
      onPointerMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => setHover(null)}
    >
      {filterable ? (
      <div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => {
          const on = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFilter(f);
                setHover(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-fg bg-fg text-bg" : "border-line-strong text-fg-muted hover:bg-surface-2 hover:text-fg"}`}
            >
              {f === "all" ? "All work" : categoryLabel[f]}
              <span className={`font-mono text-[11px] ${on ? "opacity-70" : "text-fg-subtle"}`}>{f === "all" ? projects.length : counts[f]}</span>
            </button>
          );
        })}
      </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>
      <ol className="border-t border-fg/70">
        <AnimatePresence initial={false} mode="popLayout">
        {shown.map(({ p, i }) => (
          <m.li
            key={p.slug}
            layout={!reduce}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-line"
          >
            <Link
              href={`/work/${p.slug}/`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                if (hover === null) {
                  x.jump(e.clientX);
                  y.jump(e.clientY);
                  sx.jump(e.clientX);
                  sy.jump(e.clientY);
                }
                setHover(i);
              }}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 py-6 sm:grid-cols-[4rem_1fr_9rem_13rem_2rem] sm:gap-4 sm:py-8"
            >
              <span className="project-ink font-serif text-xl italic" style={{ ["--ink" as string]: p.accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`type-display flex min-w-0 items-center gap-[0.3em] transition-transform duration-500 group-hover:translate-x-2 ${isLongWord(p.name.text) ? "text-[clamp(1.5rem,4.4vw,3.6rem)]" : "text-[clamp(2rem,5vw,4.2rem)]"}`}
              >
                {p.assets.icon ? <AppIcon icon={p.assets.icon} size="0.85em" /> : anyIcon ? <span aria-hidden className="inline-block size-[0.85em] shrink-0" /> : null}
                <C p={p.name} />
              </span>
              <span className="hidden text-sm text-fg-muted sm:block">{categoryLabel[p.category]}</span>
              <span className="hidden text-sm text-fg-muted sm:block">
                <C p={p.markets} />
              </span>
              <ArrowUpRight size={20} aria-hidden className="text-fg-subtle transition-colors group-hover:text-fg" />
            </Link>
          </m.li>
        ))}
        </AnimatePresence>
      </ol>
      <AnimatePresence>
        {hover !== null && !reduce ? (
          <m.div
            aria-hidden
            className="pointer-events-none fixed top-0 left-0 z-30 hidden lg:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="translate-x-10 -translate-y-1/2 rotate-[4deg]">
              <IPhone width={200} label="" screenAspect={deviceAspect(toDevice(projects[hover]))}>
                <DeviceScreen project={toDevice(projects[hover])} />
              </IPhone>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
