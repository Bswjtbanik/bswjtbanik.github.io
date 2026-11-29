"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Claim } from "@/components/content/claim";
import { IPhone } from "@/components/device/iphone";
import { ProjectScreen } from "@/components/device/screens";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import type { Project } from "@/content/schema";
import { publishable } from "@/content/visibility";

const ease = [0.16, 1, 0.3, 1] as const;

const domainLabel: Record<Project["domain"], string> = {
  travel: "Travel",
  remittance: "Remittance",
  lending: "Lending",
  banking: "Banking",
  payments: "Payments",
};

export function Editorial() {
  return (
    <main id="main" className="bg-bg text-fg">
      <Masthead />
      <Hero />
      <Marquee />
      <IndexOfWork />
      <Spread project={projects[1]} number="02" />
      <Career />
      <Colophon />
    </main>
  );
}

function Masthead() {
  return (
    <header className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 border-b border-fg/80 px-5 py-4 font-mono text-[11px] tracking-wide uppercase sm:grid-cols-4 sm:px-10">
      <span className="font-semibold">B. Banik</span>
      <span className="hidden text-fg-muted sm:block">iOS Engineering</span>
      <span className="hidden text-fg-muted sm:block">
        Dhaka · 23.8° N, 90.4° E
      </span>
      <nav aria-label="Primary" className="flex justify-end gap-5">
        <a href="#index" className="hover:underline">
          Index
        </a>
        <a href="#career" className="hover:underline">
          Career
        </a>
        <a href="#colophon" className="hover:underline">
          Contact
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140]);
  const phoneR = useTransform(
    scrollYProgress,
    [0, 1],
    [reduce ? 0 : -8, reduce ? 0 : 4],
  );

  return (
    <section
      ref={ref}
      aria-labelledby="ed-title"
      className="relative mx-auto max-w-[1440px] overflow-hidden px-5 pt-10 pb-20 sm:px-10 lg:min-h-[calc(100svh-49px)] lg:pt-14"
    >
      <h1
        id="ed-title"
        className="relative z-10 font-serif leading-[0.82] tracking-[-0.035em]"
      >
        <motion.span
          className="block text-[clamp(4.5rem,17vw,16.5rem)]"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease }}
        >
          Biswajit
        </motion.span>
        <motion.span
          className="block pl-[18vw] text-[clamp(4.5rem,17vw,16.5rem)] italic lg:pl-[30%]"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.1, ease }}
        >
          Banik
        </motion.span>
      </h1>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-0 lg:grid-cols-12">
        <motion.div
          style={{ y: phoneY, rotate: phoneR }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.4 }}
          className="relative z-20 hidden lg:col-span-3 lg:-mt-[15rem] lg:ml-[4%] lg:block"
        >
          <IPhone
            width={230}
            interactive
            label="Illustrative remittance app screen"
          >
            <ProjectScreen project={projects[1]} appearance="light" />
          </IPhone>
        </motion.div>
        <div className="lg:col-span-4 lg:col-start-6">
          <p className="font-mono text-[11px] tracking-wide text-fg-subtle uppercase">
            No. 01 — The engineer
          </p>
          <p className="mt-4 font-serif text-[1.7rem] leading-[1.2] tracking-[-0.01em] sm:text-[2.1rem]">
            <Claim c={profile.title} />, building quiet, dependable software for{" "}
            <em>journeys</em> and <em>money</em>.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-4 text-[15px] text-fg-muted lg:col-span-3 lg:col-start-10">
          <p>
            Currently at{" "}
            <Claim c={profile.currentCompany} className="text-fg" />. Previously{" "}
            <Claim c={profile.previousCompany} className="text-fg" /> —{" "}
            <Claim c={profile.education} />.
          </p>
          <a
            href="#index"
            className="group inline-flex items-center gap-2 self-start border-b border-fg pb-1 font-medium text-fg"
          >
            Read the index{" "}
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </a>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const words = [
    "Travel",
    "Remittance",
    "Lending",
    "Banking",
    "Payments",
    "Security",
    "Architecture",
  ];
  const row = [...words, ...words];
  return (
    <div aria-hidden className="overflow-hidden border-y border-line py-5">
      <div className="flex w-max gap-10 font-serif text-4xl italic text-fg-subtle motion-safe:animate-[marquee_40s_linear_infinite] sm:text-5xl">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            {w} <span className="font-sans text-xl not-italic">✳︎</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function IndexOfWork() {
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });

  return (
    <section
      id="index"
      aria-labelledby="index-title"
      className="relative mx-auto max-w-[1440px] px-5 py-24 sm:px-10"
      onPointerMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <h2
          id="index-title"
          className="font-serif text-6xl tracking-tight lg:col-span-5 lg:text-7xl"
        >
          Index <em>of work</em>
        </h2>
        <p className="max-w-sm self-end text-fg-muted lg:col-span-4 lg:col-start-9">
          Seven products across travel and finance. Hover to preview, select to
          read the engineering notes. All screens are illustrative wireframes.
        </p>
      </div>
      <ol
        className="mt-14 border-t border-fg/80"
        onPointerLeave={() => setHover(null)}
      >
        {projects.map((p, i) => {
          const expanded = open === i;
          return (
            <li key={p.slug} className="border-b border-line">
              <button
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  if (hover === null) {
                    // Appear at the cursor instead of springing in from the corner.
                    x.jump(e.clientX);
                    y.jump(e.clientY);
                    sx.jump(e.clientX);
                    sy.jump(e.clientY);
                  }
                  setHover(i);
                }}
                onFocus={() => setHover(null)}
                onClick={() => setOpen(expanded ? null : i)}
                aria-expanded={expanded}
                aria-controls={`ed-${p.slug}`}
                className="group grid w-full grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-6 text-left sm:grid-cols-[5rem_1fr_10rem_12rem_2rem] sm:py-7"
              >
                <span className="font-mono text-xs text-fg-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-4xl tracking-tight transition-transform duration-500 group-hover:translate-x-2 sm:text-6xl">
                  <Claim c={p.name} />
                </span>
                <span className="hidden text-sm text-fg-muted sm:block">
                  {domainLabel[p.domain]}
                </span>
                <span className="hidden text-sm text-fg-muted sm:block">
                  <Claim c={p.markets} />
                </span>
                <Plus
                  size={20}
                  aria-hidden
                  className={`transition-transform duration-500 ${expanded ? "rotate-45" : ""}`}
                  style={{ color: p.accent }}
                />
              </button>
              <AnimatePresence initial={false}>
                {expanded ? (
                  <motion.div
                    id={`ed-${p.slug}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-8 pb-10 sm:grid-cols-[5rem_1fr] lg:grid-cols-[5rem_1fr_1fr_auto]">
                      <span />
                      <p className="font-serif text-2xl leading-snug italic">
                        <Claim c={p.tagline} />
                      </p>
                      <ul className="space-y-2 text-[15px] text-fg-muted">
                        {publishable(p.contributions).map((c) => (
                          <li key={c.value} className="flex gap-2">
                            <span style={{ color: p.accent }}>—</span>
                            <Claim c={c} />
                          </li>
                        ))}
                        <li className="pt-2 font-mono text-[11px] text-fg-subtle">
                          {p.stack.join(" · ")}
                        </li>
                      </ul>
                      <div className="sm:col-start-2 lg:col-start-auto">
                        <IPhone
                          width={170}
                          label={`${p.name.value} — illustrative wireframe`}
                        >
                          <ProjectScreen project={p} appearance="light" />
                        </IPhone>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>

      {/* Cursor-following preview (fine pointers only) */}
      <AnimatePresence>
        {hover !== null && open === null && !reduce ? (
          <motion.div
            aria-hidden
            className="pointer-events-none fixed top-0 left-0 z-30 hidden lg:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.3, ease }}
          >
            <div className="translate-x-8 -translate-y-1/2 rotate-[4deg]">
              <IPhone width={200} label="">
                <ProjectScreen project={projects[hover]} appearance="light" />
              </IPhone>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function Spread({ project: p, number }: { project: Project; number: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(
    scrollYProgress,
    [0, 1],
    [reduce ? 0 : 80, reduce ? 0 : -80],
  );
  const y2 = useTransform(
    scrollYProgress,
    [0, 1],
    [reduce ? 0 : 160, reduce ? 0 : -40],
  );
  const y3 = useTransform(
    scrollYProgress,
    [0, 1],
    [reduce ? 0 : 0, reduce ? 0 : -120],
  );
  const lead = publishable(p.contributions)[0];

  return (
    <section
      ref={ref}
      aria-labelledby="spread-title"
      className="border-t border-line bg-surface-2"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-28 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[11px] tracking-wide text-fg-subtle uppercase">
            Feature · {domainLabel[p.domain]}
          </p>
          <div
            className="mt-6 font-serif text-[9rem] leading-none tracking-tighter"
            style={{ color: p.accent }}
            aria-hidden
          >
            {number}
          </div>
          <h2
            id="spread-title"
            className="mt-4 font-serif text-6xl tracking-tight"
          >
            <Claim c={p.name} />
          </h2>
          <p className="mt-4 max-w-md text-lg text-fg-muted">
            <Claim c={p.tagline} />
          </p>
          {lead ? (
            <blockquote
              className="mt-12 border-l-2 pl-6 font-serif text-3xl leading-tight italic"
              style={{ borderColor: p.accent }}
            >
              <Claim c={lead} />
            </blockquote>
          ) : null}
          <p className="mt-10 max-w-sm font-mono text-[11px] text-fg-subtle">
            {p.disclosure}
          </p>
        </div>
        <div className="relative flex min-h-[560px] items-center justify-center gap-4 sm:gap-6 lg:col-span-7">
          {[y1, y2, y3].map((y, i) => (
            <motion.div
              key={i}
              style={{ y }}
              className={i === 1 ? "z-10" : "hidden sm:block"}
            >
              <IPhone
                width={i === 1 ? 240 : 200}
                label={`${p.name.value} illustrative screen ${i + 1}`}
              >
                <ProjectScreen
                  project={p}
                  variant={i === 1 ? 0 : i === 0 ? 1 : 2}
                  appearance="light"
                />
              </IPhone>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Career() {
  return (
    <section
      id="career"
      aria-labelledby="career-title"
      className="mx-auto max-w-[1440px] px-5 py-28 sm:px-10"
    >
      <h2
        id="career-title"
        className="font-serif text-6xl tracking-tight lg:text-7xl"
      >
        Career, <em>in brief</em>
      </h2>
      <div className="mt-14 border-t border-fg/80">
        {experience.map((r) => (
          <motion.article
            key={r.company.value}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 0.8 }}
            className="grid gap-4 border-b border-line py-10 lg:grid-cols-12"
          >
            <p className="font-mono text-xs text-fg-subtle lg:col-span-2">
              <Claim c={r.start} /> — <Claim c={r.end} />
            </p>
            <div className="lg:col-span-4">
              <h3 className="font-serif text-4xl tracking-tight">
                <Claim c={r.company} />
              </h3>
              <p className="mt-1 text-fg-muted">
                <Claim c={r.title} />
              </p>
            </div>
            <ul className="space-y-2 text-[15px] text-fg-muted lg:col-span-5 lg:col-start-8">
              {publishable(r.highlights).map((h) => (
                <li key={h.value}>
                  <Claim c={h} />
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function Colophon() {
  return (
    <footer id="colophon" className="bg-fg text-bg">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-24 sm:px-10 lg:grid-cols-12">
        <h2 className="font-serif text-[clamp(3.5rem,9vw,8rem)] leading-[0.9] tracking-tight lg:col-span-8">
          Write to <em>me.</em>
        </h2>
        <ul className="flex flex-col justify-end gap-3 text-lg lg:col-span-4">
          <li>
            <a
              href={profile.github.value}
              className="inline-flex items-center gap-2 border-b border-bg/40 pb-0.5 hover:border-bg"
            >
              GitHub <ArrowUpRight size={16} aria-hidden />
            </a>
          </li>
          <li>
            <a
              href={profile.linkedin.value}
              className="inline-flex items-center gap-2 border-b border-bg/40 pb-0.5 hover:border-bg"
            >
              LinkedIn <ArrowUpRight size={16} aria-hidden />
            </a>
          </li>
          <li className="font-mono text-sm">
            <Claim c={profile.email} />
          </li>
        </ul>
      </div>
    </footer>
  );
}
