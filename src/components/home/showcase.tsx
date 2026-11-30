"use client";

import Link from "next/link";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { C } from "@/components/content/claim";
import { AppIcon } from "@/components/device/app-icon";
import { IPhone } from "@/components/device/iphone";
import { ProjectBackdrop } from "@/components/work/project-backdrop";
import { hasShots } from "@/components/device/screens";
import { ScreenDots, SwipeableScreens } from "@/components/device/swipeable-screens";
import type { PublicProject } from "@/content/public";
import { deviceAspect, toDevice } from "@/lib/device";
import { categoryLabel } from "@/lib/taxonomy";
import { isLongWord } from "@/lib/text";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Pinned, scroll-driven product showcase: the device stays centred while projects advance
 * with scroll. Each project can also be reached directly from the index (desktop) or dots (mobile).
 */
export function Showcase({ projects }: { projects: PublicProject[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [screen, setScreen] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(projects.length - 1, Math.max(0, Math.floor(v * projects.length)));
    if (i !== active) {
      setActive(i);
      setScreen(0);
    }
  });

  const p = projects[active];
  const device = toDevice(p);
  const real = hasShots(device);
  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / projects.length);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div ref={ref} style={{ height: `${projects.length * 85 + 15}svh` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden [--copy-h:400px] sm:[--copy-h:380px] lg:[--copy-h:190px]">
        <ProjectBackdrop key={p.domain} domain={p.domain} accent={p.accent} className="anim-fade -z-10 opacity-60" />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 transition-[background] duration-1000"
          style={{ background: `radial-gradient(55% 50% at 55% 58%, color-mix(in srgb, ${p.accent} 13%, transparent), transparent 72%)` }}
        />
        <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 content-center items-center gap-5 px-5 pt-20 pb-3 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pt-24">
          <div className="lg:col-span-5" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <m.article
                key={p.slug}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -22 }}
                transition={{ duration: 0.5, ease }}
              >
                <p className="flex items-baseline gap-3">
                  <span className="project-ink font-serif text-4xl leading-none italic lg:text-5xl" style={{ ["--ink" as string]: p.accent }}>
                    {String(active + 1).padStart(2, "0")}
                  </span>
                  <AppIcon icon={p.assets.icon} size={30} className="self-center" />
                  <span className="type-eyebrow">
                    {categoryLabel[p.category]} · <C p={p.markets} />
                  </span>
                </p>
                {/* Long single-word names (e.g. ShahjalalTouchPay) cannot wrap, so they get a smaller scale. */}
                <h3 className={`type-display mt-3 lg:mt-5 ${isLongWord(p.name.text) ? "text-[clamp(2rem,4.4vw,4.4rem)]" : "text-[clamp(2.3rem,5.6vw,5.2rem)]"}`}>
                  <C p={p.name} />
                </h3>
                {p.tagline ? (
                  <p className="mt-3 max-w-md text-base text-fg-muted sm:text-xl lg:mt-4">
                    <C p={p.tagline} />
                  </p>
                ) : null}
                {p.contributions.length ? (
                  <ul className="mt-6 hidden max-w-md space-y-2 border-l pl-4 text-[15px] text-fg-muted lg:block" style={{ borderColor: p.accent }}>
                    {p.contributions.slice(0, 3).map((c) => (
                      <li key={c.text}>
                        <C p={c} />
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link
                  href={`/work/${p.slug}/`}
                  className="group mt-5 inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-2 lg:mt-7"
                >
                  Read the case study
                  <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </m.article>
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center lg:col-span-4">
            <IPhone
              width="min(290px, 56vw, calc((100svh - var(--copy-h)) * 0.43))"
              interactive
              glow={p.accent}
              screenAspect={deviceAspect(device)}
              label={`${p.name.text} — ${real ? "screenshots" : "illustrative wireframe"}`}
            >
              <SwipeableScreens project={device} index={screen} onIndexChange={setScreen} />
            </IPhone>
            <ScreenDots project={device} index={screen} onChange={setScreen} className="mt-3" />
            <p className="font-mono text-[11px] text-fg-subtle">
              {real ? "App screenshots" : "Illustrative wireframe"}<span className="hidden sm:inline"> · swipe or ← →</span>
            </p>
          </div>

          <nav aria-label="Projects" className="hidden lg:col-span-3 lg:block">
            <ol className="space-y-0.5">
              {projects.map((proj, i) => (
                <li key={proj.slug}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === active ? "true" : undefined}
                    className="group flex w-full items-center gap-3 rounded-lg py-1.5 text-left"
                  >
                    <span
                      className="h-px transition-all duration-500"
                      style={{ width: i === active ? 32 : 12, background: i === active ? proj.accent : "var(--line-strong)" }}
                    />
                    <span className={`text-sm transition-colors ${i === active ? "text-fg" : "text-fg-subtle group-hover:text-fg-muted"}`}>
                      {proj.name.text}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="mx-auto mb-5 flex w-[min(1400px,calc(100%-2.5rem))] items-center gap-3 sm:w-[min(1400px,calc(100%-4rem))]">
          <span className="font-mono text-[11px] text-fg-subtle">
            {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </span>
          <div className="h-px flex-1 bg-line">
            <m.div className="h-px origin-left" style={{ scaleX: scrollYProgress, background: p.accent }} />
          </div>
        </div>
      </div>
    </div>
  );
}
