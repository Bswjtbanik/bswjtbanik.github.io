"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import { Claim } from "@/components/content/claim";
import { SwiftCode } from "@/components/code/swift-code";
import { IPhone } from "@/components/device/iphone";
import {
  ScreenDots,
  SwipeableScreens,
} from "@/components/device/swipeable-screens";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { heroSnippet } from "@/content/snippets";
import { publishable } from "@/content/visibility";
import { ArchitectureFlow } from "../shared/architecture-flow";

const ease = [0.16, 1, 0.3, 1] as const;

export function Cinematic() {
  return (
    <main id="main" className="bg-bg text-fg">
      <Nav />
      <Hero />
      <Showcase />
      <Architecture />
      <Timeline />
      <Contact />
    </main>
  );
}

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
      <nav
        aria-label="Primary"
        className="flex items-center gap-1 rounded-full border border-line bg-bg/70 py-1.5 pr-1.5 pl-4 text-sm backdrop-blur-xl"
      >
        <span className="mr-3 font-semibold tracking-tight">BB</span>
        {["Work", "Architecture", "Journey", "Contact"].map((l) => (
          <a
            key={l}
            href={`#${l.toLowerCase()}`}
            className="hidden rounded-full px-3 py-1.5 text-fg-muted transition-colors hover:text-fg sm:block"
          >
            {l}
          </a>
        ))}
        <a
          href="#contact"
          className="ml-1 rounded-full bg-fg px-3.5 py-1.5 font-medium text-bg"
        >
          Get in touch
        </a>
      </nav>
    </header>
  );
}

/* ─────────────────────────────── Hero ─────────────────────────────── */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const deviceScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, reduce ? 1 : 0.82],
  );
  const deviceY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const codeX = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);

  const words = ["iOS,", "engineered", "for trust."];

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate min-h-[100svh] overflow-hidden"
    >
      <div
        aria-hidden
        className="grid-texture absolute inset-0 -z-10 opacity-60"
      />
      <div className="mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-1 items-center gap-14 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12 lg:pt-24 lg:pb-16">
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="lg:col-span-7"
        >
          <p className="type-eyebrow anim-rise flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-success" aria-hidden />
              <Claim c={profile.title} />
            </span>
            <span aria-hidden>·</span>
            <Claim c={profile.location} />
          </p>
          <h1
            id="hero-title"
            className="type-display mt-6 text-[clamp(3.2rem,8.6vw,8.25rem)]"
          >
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]">
                <span
                  className={`anim-reveal block ${i === 2 ? "text-fg-subtle" : ""}`}
                  style={{ ["--d" as string]: `${0.1 + i * 0.09}s` }}
                >
                  {w}
                </span>
              </span>
            ))}
          </h1>
          <p className="anim-rise mt-7 max-w-xl text-lg text-fg-muted [--d:0.35s] sm:text-xl">
            <Claim c={profile.name} /> — <Claim c={profile.summary} />
          </p>
          <div className="anim-rise mt-8 flex flex-wrap items-center gap-3 [--d:0.45s]">
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded-full bg-accent-fill px-6 py-3.5 font-medium text-accent-fg transition-transform hover:scale-[1.03]"
            >
              Explore the work <ArrowDown size={16} aria-hidden />
            </a>
            <a
              href={profile.github.value}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 font-medium transition-colors hover:bg-surface-2"
            >
              GitHub <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-[auto_auto_1fr] gap-x-10 gap-y-6 border-t border-line pt-6 text-sm">
            {[
              ["Experience", profile.experienceYears, "years"],
              ["Now", profile.currentCompany, ""],
              ["Before", profile.previousCompany, ""],
            ].map(([k, c, suffix]) => (
              <div key={k as string}>
                <dt className="type-eyebrow">{k as string}</dt>
                <dd className="mt-1.5 font-medium">
                  <Claim c={c as typeof profile.name} /> {suffix as string}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
          <motion.div
            style={{ x: codeX }}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease }}
            className="absolute bottom-[4%] -left-[4%] z-20 hidden w-[430px] rounded-2xl border border-line-strong bg-[var(--code-bg)]/85 p-5 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.7)] backdrop-blur-xl xl:block 2xl:-left-[10%]"
          >
            <div className="mb-4 flex items-center gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 font-mono text-[11px] text-fg-subtle">
                ShipIt.swift
              </span>
            </div>
            <SwiftCode
              code={heroSnippet}
              typing
              speed={22}
              startDelay={1100}
              className="text-[12px]"
            />
          </motion.div>
          <motion.div
            style={{ scale: deviceScale, y: deviceY }}
            initial={{ opacity: 0, y: 60, rotate: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1.4, delay: 0.25, ease }}
            className="relative z-10 lg:mr-6"
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <IPhone
                width={310}
                interactive
                glow={projects[0].accent}
                label="Illustrative travel app screen"
              >
                <SwipeableScreens project={projects[0]} />
              </IPhone>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <a
        href="#work"
        aria-label="Scroll to featured work"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-fg-subtle sm:flex"
      >
        <span className="type-eyebrow">Scroll</span>
        <span className="h-10 w-px bg-gradient-to-b from-fg-subtle to-transparent" />
      </a>
    </section>
  );
}

/* ───────────────────────────── Showcase ───────────────────────────── */
function Showcase() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [screen, setScreen] = useState(0);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(
      projects.length - 1,
      Math.max(0, Math.floor(v * projects.length)),
    );
    if (i !== active) {
      setActive(i);
      setScreen(0);
      setOpen(false);
    }
  });

  const p = projects[active];
  const scrollTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top =
      el.offsetTop +
      (el.offsetHeight - window.innerHeight) * ((i + 0.5) / projects.length);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section
      id="work"
      ref={ref}
      aria-labelledby="work-title"
      style={{ height: `${projects.length * 90 + 10}vh` }}
      className="relative"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden [--copy-h:430px] lg:[--copy-h:200px]">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 transition-[background] duration-1000"
          style={{
            background: `radial-gradient(60% 50% at 50% 60%, color-mix(in srgb, ${p.accent} 14%, transparent), transparent 70%)`,
          }}
        />
        <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 content-center items-center gap-5 px-5 pt-20 pb-4 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pt-24">
          {/* Copy */}
          <div className="order-1 lg:col-span-5">
            <h2 id="work-title" className="type-eyebrow">
              Featured work · {String(active + 1).padStart(2, "0")} /{" "}
              {String(projects.length).padStart(2, "0")}
            </h2>
            <AnimatePresence mode="wait">
              <motion.div
                key={p.slug}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -24 }}
                transition={{ duration: 0.5, ease }}
              >
                <p
                  className="mt-4 font-mono text-xs"
                  style={{ color: p.accent }}
                >
                  <Claim c={p.context} />
                </p>
                <h3 className="type-display mt-2 text-[clamp(2.4rem,6vw,5.5rem)] lg:mt-3">
                  <Claim c={p.name} />
                </h3>
                <p className="mt-3 max-w-md text-base text-fg-muted sm:text-xl lg:mt-4">
                  <Claim c={p.tagline} />
                </p>
                <p className="mt-3 hidden text-sm text-fg-subtle sm:block">
                  <Claim c={p.markets} />
                </p>
                <button
                  type="button"
                  onClick={() => setOpen((o) => !o)}
                  aria-expanded={open}
                  aria-controls={`case-${p.slug}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-2 lg:mt-6"
                >
                  Engineering notes
                  <ChevronDown
                    size={14}
                    aria-hidden
                    className={`transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      id={`case-${p.slug}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease }}
                      className="overflow-hidden"
                    >
                      <ul
                        className="mt-5 space-y-2.5 border-l pl-4 text-[15px] text-fg-muted"
                        style={{ borderColor: p.accent }}
                      >
                        {publishable(p.contributions).map((c) => (
                          <li key={c.value}>
                            <Claim c={c} />
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-fg-muted"
                          >
                            {s}
                          </span>
                        ))}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Device */}
          <div className="order-2 flex flex-col items-center lg:col-span-4">
            <IPhone
              width="min(290px, 60vw, calc((100svh - var(--copy-h)) * 0.4615))"
              interactive
              glow={p.accent}
              label={`${p.name.value} — illustrative wireframe`}
            >
              <SwipeableScreens
                project={p}
                index={screen}
                onIndexChange={setScreen}
              />
            </IPhone>
            <ScreenDots
              project={p}
              index={screen}
              onChange={setScreen}
              className="mt-3"
            />
            <p className="text-center font-mono text-[11px] text-fg-subtle">
              Illustrative wireframe
              <span className="hidden sm:inline"> · swipe or use ← →</span>
            </p>
          </div>

          {/* Index */}
          <nav
            aria-label="Projects"
            className="order-3 hidden lg:col-span-3 lg:block"
          >
            <ol className="space-y-1">
              {projects.map((proj, i) => (
                <li key={proj.slug}>
                  <button
                    type="button"
                    onClick={() => scrollTo(i)}
                    aria-current={i === active}
                    className="group flex w-full items-center gap-3 rounded-lg py-1.5 text-left"
                  >
                    <span
                      className="h-px transition-all duration-500"
                      style={{
                        width: i === active ? 32 : 12,
                        background:
                          i === active ? proj.accent : "var(--line-strong)",
                      }}
                    />
                    <span
                      className={`text-sm transition-colors ${i === active ? "text-fg" : "text-fg-subtle group-hover:text-fg-muted"}`}
                    >
                      {proj.name.value}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="mx-auto mb-6 h-px w-[min(1400px,calc(100%-2.5rem))] bg-line">
          <motion.div
            className="h-px origin-left"
            style={{ scaleX: scrollYProgress, background: p.accent }}
          />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Architecture ─────────────────────────── */
function Architecture() {
  return (
    <section
      id="architecture"
      aria-labelledby="arch-title"
      className="mx-auto max-w-[1400px] px-5 py-32 sm:px-8"
    >
      <p className="type-eyebrow">Engineering visualised</p>
      <h2
        id="arch-title"
        className="type-display mt-4 max-w-4xl text-[clamp(2.4rem,5.5vw,4.8rem)]"
      >
        Architecture you can{" "}
        <span className="text-fg-subtle">watch think.</span>
      </h2>
      <p className="mt-5 max-w-2xl text-lg text-fg-muted">
        An original, interactive walkthrough of MVVM with Coordinators. In the
        full site this pattern repeats for Swift Concurrency, token refresh,
        networking, modularisation, testing and CI/CD.
      </p>
      <div className="mt-12">
        <ArchitectureFlow />
      </div>
    </section>
  );
}

/* ───────────────────────────── Timeline ───────────────────────────── */
function Timeline() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 70%", "end 60%"],
  });
  return (
    <section
      id="journey"
      ref={ref}
      aria-labelledby="journey-title"
      className="mx-auto max-w-[1400px] px-5 py-32 sm:px-8"
    >
      <p className="type-eyebrow">Journey</p>
      <h2
        id="journey-title"
        className="type-display mt-4 text-[clamp(2.4rem,5.5vw,4.8rem)]"
      >
        The journey <span className="text-fg-subtle">so far.</span>
      </h2>
      <div className="relative mt-16 grid gap-16 pl-8 sm:pl-12">
        <div
          className="absolute top-0 bottom-0 left-[7px] w-px bg-line sm:left-[11px]"
          aria-hidden
        >
          <motion.div
            className="h-full w-px origin-top bg-accent"
            style={{ scaleY: scrollYProgress }}
          />
        </div>
        {experience.map((r) => (
          <motion.article
            key={r.company.value}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20% 0px" }}
            transition={{ duration: 0.8, ease }}
            className="relative grid gap-6 lg:grid-cols-12"
          >
            <span
              className="absolute top-2 -left-8 size-[15px] rounded-full border-2 border-accent bg-bg sm:-left-12 sm:size-[23px]"
              aria-hidden
            />
            <div className="lg:col-span-4">
              <p className="font-mono text-sm text-fg-subtle">
                <Claim c={r.start} /> — <Claim c={r.end} />
              </p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                <Claim c={r.company} />
              </h3>
              <p className="mt-1 text-fg-muted">
                <Claim c={r.title} />
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
              {publishable(r.highlights).map((h) => (
                <li
                  key={h.value}
                  className="rounded-2xl border border-line bg-surface-1 p-5 text-[15px] text-fg-muted"
                >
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

/* ───────────────────────────── Contact ───────────────────────────── */
function Contact() {
  return (
    <footer id="contact" className="border-t border-line">
      <div className="mx-auto max-w-[1400px] px-5 py-32 sm:px-8">
        <p className="type-eyebrow">Contact</p>
        <h2 className="type-display mt-4 text-[clamp(2.8rem,8vw,7.5rem)]">
          Let&apos;s build{" "}
          <span className="text-fg-subtle">what&apos;s next.</span>
        </h2>
        <div className="mt-12 flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5">
            <Claim c={profile.email} />
          </span>
          <a
            href={profile.linkedin.value}
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 hover:bg-surface-2"
          >
            LinkedIn <ArrowUpRight size={16} aria-hidden />
          </a>
          <a
            href={profile.github.value}
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 hover:bg-surface-2"
          >
            GitHub <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
