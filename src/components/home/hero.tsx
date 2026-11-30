"use client";

import Link from "next/link";
import { m, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { useRef } from "react";
import { SwiftCode } from "@/components/code/swift-code";
import { C } from "@/components/content/claim";
import { IPhone } from "@/components/device/iphone";
import type { DeviceProject } from "@/components/device/screens";
import { DeviceScreen, hasShots } from "@/components/device/screens";
import { SwipeableScreens } from "@/components/device/swipeable-screens";
import type { PublicCopy, PublicProfile } from "@/content/public";
import { heroSnippet } from "@/content/snippets";
import { deviceAspect } from "@/lib/device";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function Hero({
  profile,
  copy,
  devices,
}: {
  profile: PublicProfile;
  copy: Pick<PublicCopy, "heroLines" | "heroSummary">;
  devices: DeviceProject[];
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -110]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.86]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const backX = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);

  const lines = copy.heroLines.length ? copy.heroLines : profile.name ? [profile.name] : [];
  const [front, back] = devices;
  const overlayZ = front && hasShots(front) ? "z-[5]" : "z-20";

  const meta = [
    ["Experience", profile.experienceYears && { ...profile.experienceYears, text: `${profile.experienceYears.text} years` }],
    ["Now", profile.currentCompany],
    ["Before", profile.previousCompany],
  ] as const;

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div aria-hidden className="grid-texture absolute inset-0 -z-10 opacity-60" />
      <div
        aria-hidden
        className="absolute top-[12%] right-[-10%] -z-10 h-[80%] w-[70%] lg:right-[-5%] lg:w-[50%]"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--accent) 16%, transparent), transparent)" }}
      />
      <div className="mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-1 content-center gap-x-8 gap-y-8 px-5 pt-24 pb-16 sm:px-8 sm:pt-28 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:gap-y-0 lg:pt-24 lg:pb-14">
        <m.div style={{ y: textY, opacity: textOpacity }} className="lg:col-span-7 lg:self-end">
          <p className="type-eyebrow anim-rise flex flex-wrap items-center gap-x-3 gap-y-1">
            {profile.title ? (
              <span className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-success" aria-hidden />
                <C p={profile.title} />
              </span>
            ) : null}
            {profile.title && profile.location ? <span aria-hidden>·</span> : null}
            <C p={profile.location} />
          </p>

          <h1
            id="hero-title"
            className={`type-display mt-5 sm:mt-6 ${lines.some((l) => l.text.length > 10) ? "text-[clamp(2.7rem,9.5vw,6.6rem)]" : "text-[clamp(3rem,13vw,8.6rem)]"}`}
          >
            {lines.length ? (
              lines.map((l, i) => (
                <span key={i} className="block overflow-hidden pb-[0.07em]">
                  <span
                    className={`anim-reveal block ${i === lines.length - 1 && lines.length > 1 ? "text-fg-subtle" : ""}`}
                    style={{ ["--d" as string]: `${0.08 + i * 0.09}s` }}
                  >
                    <C p={l} />
                  </span>{" "}
                </span>
              ))
            ) : (
              <span className="anim-rise block">Portfolio</span>
            )}
          </h1>
        </m.div>

        <m.div style={{ y: textY, opacity: textOpacity }} className="order-3 lg:order-none lg:col-span-7 lg:row-start-2">
          {copy.heroSummary ? (
            <p className="anim-rise max-w-xl text-lg text-fg-muted [--d:0.32s] sm:text-xl lg:mt-7">
              {profile.name ? (
                <>
                  <C p={profile.name} className="text-fg" /> —{" "}
                </>
              ) : null}
              <C p={copy.heroSummary} />
            </p>
          ) : null}

          <div className="anim-rise mt-8 flex flex-wrap items-center gap-3 [--d:0.42s] lg:mt-9">
            {front ? (
              <Link
                href="/#work"
                className="inline-flex items-center gap-2 rounded-full bg-accent-fill px-6 py-3.5 font-medium text-accent-fg transition-[filter] hover:brightness-110"
              >
                Explore the work <ArrowDown size={16} aria-hidden />
              </Link>
            ) : null}
            <Link
              href="/lab/"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 font-medium transition-colors hover:bg-surface-2"
            >
              Open the Lab
            </Link>
            {profile.github ? (
              <a
                href={profile.github.text}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-3.5 font-medium text-fg-muted transition-colors hover:text-fg"
              >
                GitHub <ArrowUpRight size={15} aria-hidden />
              </a>
            ) : null}
          </div>

          {meta.some(([, v]) => v) ? (
            <dl className="anim-rise mt-10 grid max-w-xl grid-cols-[auto_auto_1fr] gap-x-6 gap-y-4 border-t border-line pt-6 text-sm [--d:0.52s] sm:gap-x-10 lg:mt-12">
              {meta.map(([k, v]) =>
                v ? (
                  <div key={k}>
                    <dt className="type-eyebrow">{k}</dt>
                    <dd className="mt-1.5 font-medium">
                      <C p={v} />
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
          ) : null}
        </m.div>

        {front ? (
          <m.div
            style={{ scale: stageScale, y: stageY }}
            // Over a real screenshot, decorations tuck behind the device so the app's UI stays fully visible.
            data-real={hasShots(front) || undefined}
            className="relative order-2 mx-auto h-[400px] w-full max-w-[400px] sm:h-[600px] sm:max-w-[600px] lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mr-0 lg:h-[660px] lg:max-w-none lg:self-center"
          >
            {back ? (
              <m.div
                style={{ x: backX }}
                className="anim-device absolute top-[3%] right-[4%] z-0 [--d:0.35s] sm:right-[8%] lg:right-[3%]"
              >
                <div className="rotate-[9deg] opacity-90">
                  <IPhone width="clamp(140px, 36vw, 230px)" screenAspect={deviceAspect(back)} label={`${back.name} — ${hasShots(back) ? "screenshot" : "illustrative wireframe"}`}>
                    <DeviceScreen project={back} appearance="light" />
                  </IPhone>
                </div>
              </m.div>
            ) : null}
            <div className="anim-device absolute bottom-[1%] left-[6%] z-10 [--d:0.2s] sm:left-[12%] lg:left-[8%]">
              <m.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
                <IPhone width="clamp(170px, 46vw, 290px)" interactive glow={front.accent} screenAspect={deviceAspect(front)} label={`${front.name} — ${hasShots(front) ? "screenshots" : "illustrative wireframe"}, swipeable`}>
                  <SwipeableScreens project={front} />
                </IPhone>
              </m.div>
            </div>
            <div className={`anim-rise absolute top-[12%] hidden items-center ${overlayZ} ${front && hasShots(front) ? "-left-[26%]" : "-left-[14%]"} gap-2 rounded-full border border-line-strong bg-bg/80 px-3 py-1.5 font-mono text-[11px] text-fg-muted backdrop-blur-md [--d:0.9s] lg:flex`}>
              <Check size={12} className="text-success" aria-hidden /> Build Succeeded
            </div>
            <div className={`anim-rise absolute bottom-[-2%] -left-[38%] hidden w-[380px] ${overlayZ} overflow-hidden rounded-2xl border border-line-strong bg-[var(--code-bg)] p-4 shadow-[0_40px_80px_-24px_rgb(0_0_0/0.65)] [--d:0.7s] xl:block`}>
              <div className="mb-3 flex items-center gap-1.5" aria-hidden>
                <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="size-2.5 rounded-full bg-[#febc2e]" />
                <span className="size-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-3 font-mono text-[11px] text-fg-subtle">ShipIt.swift</span>
              </div>
              <SwiftCode code={heroSnippet} typing speed={24} startDelay={1200} className="text-[11px]" />
            </div>
          </m.div>
        ) : null}
      </div>
      <a
        href="#work"
        aria-label="Scroll to featured work"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-fg-subtle lg:flex"
      >
        <span className="type-eyebrow">Scroll</span>
        <span className="h-10 w-px bg-gradient-to-b from-fg-subtle to-transparent" />
      </a>
    </section>
  );
}
