"use client";

import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { C } from "@/components/content/claim";
import { AppIcon } from "@/components/device/app-icon";
import type { PublicProject } from "@/content/public";
import { categoryLabel, categoryOrder } from "@/lib/taxonomy";
import { isLongWord } from "@/lib/text";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Filter = PublicProject["category"] | "all";
const spring = { type: "spring", stiffness: 380, damping: 26 } as const;

/**
 * App Store–style showcase of every shipped app: official icon (when its publication is approved),
 * name, industry and employer, with links to the case study and the App Store listing.
 * Category filters animate the grid; hover lifts the card and springs the icon.
 */
export function AppGrid({ projects, headingLevel = "h3" }: { projects: PublicProject[]; headingLevel?: "h2" | "h3" }) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const counts = Object.fromEntries(categoryOrder.map((c) => [c, projects.filter((p) => p.category === c).length]));
  const filters: Filter[] = ["all", ...categoryOrder.filter((c) => counts[c] > 0)];
  const shown = projects.filter((p) => filter === "all" || p.category === filter);
  const H = headingLevel;

  return (
    <div>
      <div role="group" aria-label="Filter apps by category" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const on = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-fg bg-fg text-bg" : "border-line-strong text-fg-muted hover:bg-surface-2 hover:text-fg"}`}
            >
              {f === "all" ? "All apps" : categoryLabel[f]}
              <span className={`font-mono text-[11px] ${on ? "opacity-70" : "text-fg-subtle"}`}>{f === "all" ? projects.length : counts[f]}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "app" : "apps"} shown
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((p) => (
            <m.li
              key={p.slug}
              layout={!reduce}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <m.article
                whileHover={reduce ? undefined : { y: -4 }}
                transition={spring}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface-1 p-4 transition-[border-color,box-shadow] duration-300 hover:border-[color-mix(in_srgb,var(--card-accent)_45%,var(--line-strong))] hover:shadow-[0_24px_60px_-30px_var(--card-accent)] sm:p-5"
                style={{ ["--card-accent" as string]: p.accent }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-45"
                  style={{ background: `radial-gradient(closest-side, ${p.accent}, transparent)` }}
                />
                <div className="relative flex items-start justify-between gap-3">
                  {p.assets.icon ? (
                    <m.span className="inline-block" whileHover={reduce ? undefined : { scale: 1.08, rotate: -3 }} transition={spring}>
                      <AppIcon icon={p.assets.icon} size="clamp(48px, 13vw, 64px)" />
                    </m.span>
                  ) : (
                    <span aria-hidden className="mt-1 h-1.5 w-10 rounded-full" style={{ background: p.accent }} />
                  )}
                  <span className="hidden rounded-full border border-line px-2.5 py-0.5 text-[11px] text-fg-muted sm:inline-flex">{categoryLabel[p.category]}</span>
                </div>
                <H
                  className={`relative mt-4 leading-snug font-semibold tracking-tight [overflow-wrap:anywhere] sm:mt-5 sm:text-xl sm:[overflow-wrap:normal] ${isLongWord(p.name.text) ? "text-[clamp(0.8rem,3.6vw,1rem)]" : "text-base"}`}
                >
                  <C p={p.name} />
                </H>
                <dl className="relative mt-1.5 space-y-0.5 text-[13px] text-fg-muted sm:mt-2 sm:text-sm">
                  {p.product.industry ? (
                    <div className="flex gap-1.5">
                      <dt className="sr-only">Industry</dt>
                      <dd>
                        <C p={p.product.industry} />
                      </dd>
                    </div>
                  ) : null}
                  {p.employerName ? (
                    <div>
                      <dt className="sr-only">Employer</dt>
                      <dd>
                        <span className="text-fg-subtle">Built at </span>
                        <C p={p.employerName} />
                      </dd>
                    </div>
                  ) : null}
                </dl>
                <div className="relative mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-5 text-[13px] sm:pt-6 sm:text-sm">
                  <Link href={`/work/${p.slug}/`} className="inline-flex items-center gap-1.5 font-medium after:absolute after:inset-0 after:content-['']">
                    Case study <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                    <span className="sr-only">: {p.name.text}</span>
                  </Link>
                  {p.appStore && p.appStore.status !== "missing" ? (
                    <a href={p.appStore.text} rel="noopener" className="relative z-10 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                      App Store <ArrowUpRight size={13} aria-hidden />
                      <span className="sr-only">: {p.name.text}</span>
                    </a>
                  ) : null}
                </div>
              </m.article>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
