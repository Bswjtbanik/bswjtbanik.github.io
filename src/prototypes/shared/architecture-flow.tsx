"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Pause, Play, StepForward } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Interactive MVVM + Coordinator walkthrough. Original, generic example — a flight search —
 * not a depiction of any employer's implementation.
 */
type NodeId = "view" | "vm" | "service" | "coordinator";

const nodes: Record<
  NodeId,
  { label: string; sub: string; x: number; y: number }
> = {
  view: { label: "View", sub: "UIKit / SwiftUI", x: 14, y: 26 },
  vm: { label: "ViewModel", sub: "@MainActor state", x: 50, y: 26 },
  service: { label: "Service", sub: "async networking", x: 86, y: 26 },
  coordinator: { label: "Coordinator", sub: "navigation", x: 50, y: 80 },
};

const steps: { from: NodeId; to: NodeId; title: string; detail: string }[] = [
  {
    from: "view",
    to: "vm",
    title: "Intent",
    detail:
      "The user taps Search. The view forwards a plain intent — no business logic in the view.",
  },
  {
    from: "vm",
    to: "service",
    title: "Async request",
    detail:
      "The view model awaits the service inside a Task it owns, so leaving the screen cancels it.",
  },
  {
    from: "service",
    to: "vm",
    title: "Domain model",
    detail:
      "The service decodes the response into value types and returns them, or throws a typed error.",
  },
  {
    from: "vm",
    to: "view",
    title: "State",
    detail:
      "The view model publishes a new immutable state; the view renders it. Easy to snapshot-test.",
  },
  {
    from: "vm",
    to: "coordinator",
    title: "Navigation event",
    detail:
      "Selecting a result emits an event. The coordinator — not the view — decides what screen comes next.",
  },
];

export function ArchitectureFlow({
  accent = "var(--accent)",
  stacked = false,
}: {
  accent?: string;
  stacked?: boolean;
}) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((s) => (s + 1) % steps.length), 2600);
    return () => clearInterval(id);
  }, [playing]);

  const current = steps[step];
  const a = nodes[current.from];
  const b = nodes[current.to];

  return (
    <div
      className={`grid gap-4 ${stacked ? "" : "lg:grid-cols-[1.4fr_1fr] lg:gap-6"}`}
    >
      <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-surface-1 sm:aspect-[16/9]">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {steps.map((s, i) => {
            const p = nodes[s.from];
            const q = nodes[s.to];
            return (
              <line
                key={i}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke={i === step ? accent : "var(--line-strong)"}
                strokeWidth={i === step ? 0.5 : 0.25}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "stroke 0.4s" }}
              />
            );
          })}
        </svg>
        {/* Travelling packet */}
        <motion.span
          key={step}
          aria-hidden
          className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: accent, boxShadow: `0 0 18px ${accent}` }}
          initial={{ left: `${a.x}%`, top: `${a.y}%`, opacity: 0 }}
          animate={{ left: `${b.x}%`, top: `${b.y}%`, opacity: [0, 1, 1, 0.9] }}
          transition={{ duration: reduce ? 0 : 1.2, ease: [0.65, 0, 0.35, 1] }}
        />
        {(Object.keys(nodes) as NodeId[]).map((id) => {
          const n = nodes[id];
          const active = id === current.from || id === current.to;
          return (
            <div
              key={id}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-bg px-3 py-2 text-center transition-all duration-500 sm:px-5 sm:py-3"
              style={{
                left: `${n.x}%`,
                top: `${n.y}%`,
                borderColor: active ? accent : "var(--line-strong)",
                boxShadow: active
                  ? `0 0 0 4px color-mix(in srgb, ${accent} 18%, transparent)`
                  : "none",
              }}
            >
              <div className="text-sm font-semibold sm:text-base">
                {n.label}
              </div>
              <div className="hidden font-mono text-[11px] text-fg-subtle sm:block">
                {n.sub}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className={`flex flex-col justify-between rounded-3xl border border-line bg-surface-1 ${stacked ? "gap-4 p-5" : "gap-6 p-6"}`}
      >
        <div aria-live="polite">
          <div className="type-eyebrow">
            Step {step + 1} / {steps.length}
          </div>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight">
            {current.title}
          </h3>
          <p className="mt-2 text-fg-muted">{current.detail}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg"
            aria-pressed={playing}
          >
            {playing ? (
              <Pause size={14} aria-hidden />
            ) : (
              <Play size={14} aria-hidden />
            )}
            {playing ? "Pause" : "Play flow"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % steps.length);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm"
          >
            <StepForward size={14} aria-hidden /> Next step
          </button>
        </div>
        <ol className="flex gap-1.5" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s.title} className="flex-1">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(i);
                }}
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={i === step}
                className="block h-6 w-full"
              >
                <span
                  className="block h-1 rounded-full transition-colors"
                  style={{
                    background: i <= step ? accent : "var(--line-strong)",
                  }}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
