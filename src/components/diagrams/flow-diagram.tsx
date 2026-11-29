"use client";

import { motion } from "motion/react";
import { Pause, Play, StepForward } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export type FlowNode = { id: string; label: string; sub?: string; x: number; y: number };
export type FlowStep = { from: string; to: string; title: string; detail: string };
export type FlowSpec = { nodes: FlowNode[]; steps: FlowStep[]; edges?: [string, string][] };

/**
 * Step-through diagram: nodes positioned in a percentage space, one highlighted edge per step,
 * a packet travelling along it, and an aria-live caption. Fully keyboard operable.
 */
export function FlowDiagram({
  spec,
  accent = "var(--accent)",
  stacked = false,
  label,
}: {
  spec: FlowSpec;
  accent?: string;
  stacked?: boolean;
  label: string;
}) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const byId = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((s) => (s + 1) % spec.steps.length), 2800);
    return () => clearInterval(id);
  }, [playing, spec.steps.length]);

  const current = spec.steps[step];
  const a = byId[current.from];
  const b = byId[current.to];
  const edges: [string, string][] = [
    ...(spec.edges ?? []),
    ...spec.steps.map((s) => [s.from, s.to] as [string, string]),
  ];
  const go = (i: number) => {
    setPlaying(false);
    setStep((i + spec.steps.length) % spec.steps.length);
  };

  return (
    <div className={`grid gap-4 ${stacked ? "" : "lg:grid-cols-[1.45fr_1fr] lg:gap-5"}`}>
      <div
        role="img"
        aria-label={`${label}: step ${step + 1}, ${current.title}`}
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-surface-1 sm:aspect-[16/10]"
      >
        <div aria-hidden className="grid-texture absolute inset-0 opacity-50" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {edges.map(([f, t], i) => {
            const p = byId[f];
            const q = byId[t];
            const active = (f === current.from && t === current.to) || (f === current.to && t === current.from);
            return (
              <line
                key={`${f}-${t}-${i}`}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke={active ? accent : "var(--line-strong)"}
                strokeWidth={active ? 1.5 : 1}
                strokeDasharray={active ? undefined : "3 4"}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "stroke 0.4s" }}
              />
            );
          })}
        </svg>
        <motion.span
          key={step}
          aria-hidden
          className="absolute z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: accent, boxShadow: `0 0 16px ${accent}` }}
          initial={{ left: `${a.x}%`, top: `${a.y}%`, opacity: 0 }}
          animate={{ left: `${b.x}%`, top: `${b.y}%`, opacity: [0, 1, 1, 0] }}
          transition={{ duration: reduce ? 0 : 1.3, ease: [0.65, 0, 0.35, 1] }}
        />
        {spec.nodes.map((n) => {
          const active = n.id === current.from || n.id === current.to;
          return (
            <div
              key={n.id}
              className="absolute z-20 max-w-[30%] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-bg px-2 py-1.5 text-center transition-[border-color,box-shadow] duration-500 sm:rounded-2xl sm:px-4 sm:py-2.5"
              style={{
                left: `${n.x}%`,
                top: `${n.y}%`,
                borderColor: active ? accent : "var(--line-strong)",
                boxShadow: active ? `0 0 0 4px color-mix(in srgb, ${accent} 16%, transparent)` : "none",
              }}
            >
              <div className="text-[11px] leading-tight font-semibold whitespace-nowrap sm:text-sm">{n.label}</div>
              {n.sub ? <div className="hidden font-mono text-[10px] text-fg-subtle sm:block">{n.sub}</div> : null}
            </div>
          );
        })}
      </div>

      <div className={`flex flex-col justify-between rounded-3xl border border-line bg-surface-1 ${stacked ? "gap-4 p-5" : "gap-6 p-6"}`}>
        <div aria-live="polite">
          <p className="type-eyebrow">
            Step {step + 1} / {spec.steps.length}
          </p>
          <h4 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{current.title}</h4>
          <p className="mt-2 text-[15px] text-fg-muted">{current.detail}</p>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
              className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg"
            >
              {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => go(step + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm hover:bg-surface-2"
            >
              <StepForward size={14} aria-hidden /> Next
            </button>
          </div>
          <ol className="mt-4 flex gap-1.5" aria-label="Steps">
            {spec.steps.map((s, i) => (
              <li key={s.title} className="flex-1">
                <button type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === step} className="block h-6 w-full">
                  <span className="block h-1 rounded-full transition-colors" style={{ background: i <= step ? accent : "var(--line-strong)" }} />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
