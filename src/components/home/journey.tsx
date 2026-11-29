"use client";

import Link from "next/link";
import { motion, useScroll } from "motion/react";
import { GraduationCap } from "lucide-react";
import { useRef } from "react";
import { C } from "@/components/content/claim";
import type { Pub, PublicRole } from "@/content/public";

/**
 * Scroll-driven career journey: a progress line fills as you read; each chapter shows the
 * company, role, dates, milestones, linked projects and the stack that grew with it.
 */
export function Journey({
  roles,
  education,
}: {
  roles: PublicRole[];
  education: { institution: Pub; degree: Pub | null; period: Pub | null } | null;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });

  return (
    <ol ref={ref} className="relative mt-16 grid gap-20 pl-9 sm:pl-14">
      <div className="absolute top-2 bottom-2 left-[7px] w-px bg-line sm:left-[11px]" aria-hidden>
        <motion.div className="h-full w-px origin-top bg-accent" style={{ scaleY: scrollYProgress }} />
      </div>

      {roles.map((r) => (
        <motion.li
          key={r.id}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative grid gap-8 lg:grid-cols-12"
        >
          <span className="absolute top-1.5 -left-9 size-[15px] rounded-full border-2 border-accent bg-bg sm:-left-14 sm:size-[23px]" aria-hidden />
          <div className="lg:col-span-4">
            <p className="font-mono text-sm text-fg-subtle">
              <C p={r.start} /> — <C p={r.end} />
            </p>
            <h3 className="type-display mt-3 text-4xl sm:text-5xl">
              <C p={r.company} />
            </h3>
            <p className="mt-2 text-lg">
              <C p={r.title} />
            </p>
            {r.about ? (
              <p className="mt-3 text-fg-muted">
                <C p={r.about} />
              </p>
            ) : null}
            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Stack">
              {r.stack.map((s) => (
                <li key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-fg-muted">
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 lg:col-span-8">
            {r.highlights.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {r.highlights.map((h) => (
                  <li key={h.text} className="rounded-2xl border border-line bg-surface-1 p-5 text-[15px] text-fg-muted">
                    <C p={h} />
                  </li>
                ))}
              </ul>
            ) : null}
            {r.projects.length ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="type-eyebrow mr-1">Projects</span>
                {r.projects.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/work/${p.slug}/`}
                    className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm transition-colors hover:border-line-strong"
                  >
                    <span className="size-2 rounded-full" style={{ background: p.accent }} aria-hidden />
                    <C p={p.name} />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </motion.li>
      ))}

      {education ? (
        <li className="relative grid gap-4 lg:grid-cols-12">
          <span className="absolute top-0.5 -left-9 grid size-[15px] place-items-center rounded-full border-2 border-line-strong bg-bg sm:-left-14 sm:size-[23px]" aria-hidden />
          <div className="lg:col-span-4">
            <p className="font-mono text-sm text-fg-subtle">
              <C p={education.period} />
            </p>
            <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              <GraduationCap size={26} className="text-fg-subtle" aria-hidden /> Education
            </h3>
          </div>
          <div className="lg:col-span-8">
            <p className="text-lg">
              <C p={education.degree} />
            </p>
            <p className="text-fg-muted">
              <C p={education.institution} />
            </p>
          </div>
        </li>
      ) : null}
    </ol>
  );
}
