"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Illustrates actor-based token refresh: three concurrent requests hit an expired token,
 * the TokenStore actor starts exactly one refresh, the others await the same Task,
 * then all three retry successfully. Original, generic example.
 */
const phases = [
  {
    title: "Idle",
    detail: "Three screens are about to call the API at the same moment.",
  },
  {
    title: "Concurrent requests",
    detail:
      "Requests A, B and C all ask the TokenStore actor for a valid token.",
  },
  {
    title: "Expired → one refresh",
    detail:
      "The actor sees the token has expired. Only the first caller starts a refresh Task.",
  },
  {
    title: "Coalesced",
    detail:
      "B and C find refreshTask in flight and await the same task — no duplicate refreshes, no race.",
  },
  {
    title: "Refreshed",
    detail:
      "The auth server returns a new token. The actor stores it and clears refreshTask.",
  },
  {
    title: "All succeed",
    detail:
      "Each request resumes with the fresh token and completes. One refresh served three callers.",
  },
];

const lanes = ["A", "B", "C"] as const;

export function TokenRefreshViz({
  accent = "var(--swift)",
  compact = false,
}: {
  accent?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [running, setRunning] = useState(false);

  const done = phase >= phases.length - 1;
  const active = running && !done;

  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setPhase((p) => p + 1), reduce ? 400 : 1500);
    return () => clearTimeout(id);
  }, [active, phase, reduce]);

  const laneState = (i: number) => {
    if (phase === 0) return "idle";
    if (phase === 1) return "request";
    if (phase === 2) return i === 0 ? "refreshing" : "request";
    if (phase === 3) return i === 0 ? "refreshing" : "awaiting";
    if (phase === 4) return "resuming";
    return "done";
  };

  const tone: Record<string, string> = {
    idle: "var(--line-strong)",
    request: "var(--accent)",
    refreshing: accent,
    awaiting: "var(--fg-subtle)",
    resuming: "var(--accent)",
    done: "var(--success)",
  };
  const labelFor: Record<string, string> = {
    idle: "idle",
    request: "validToken()",
    refreshing: "starts refresh",
    awaiting: "awaits task",
    resuming: "resumes",
    done: "200 OK",
  };

  return (
    <div className={`flex h-full flex-col gap-4 ${compact ? "text-sm" : ""}`}>
      <div className="grid flex-1 grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2">
        <div className="flex flex-col gap-3">
          {lanes.map((l, i) => {
            const s = laneState(i);
            return (
              <div
                key={l}
                className="rounded-xl border bg-bg px-3 py-2 transition-colors duration-500"
                style={{ borderColor: tone[s] }}
              >
                <div className="text-xs font-semibold">Request {l}</div>
                <div className="font-mono text-[10px] text-fg-muted">
                  {labelFor[s]}
                </div>
              </div>
            );
          })}
        </div>
        <Wire
          active={phase >= 1 && phase <= 3}
          color="var(--accent)"
          reduce={!!reduce}
        />
        <div
          className="rounded-2xl border-2 bg-surface-2 p-3 text-center transition-colors duration-500"
          style={{
            borderColor:
              phase >= 2 && phase <= 4 ? accent : "var(--line-strong)",
          }}
        >
          <div className="font-mono text-[10px] text-fg-subtle">actor</div>
          <div className="text-sm font-semibold">TokenStore</div>
          <div
            className="mt-2 rounded-md bg-bg px-2 py-1 font-mono text-[10px]"
            style={{
              color: phase >= 2 && phase <= 3 ? accent : "var(--fg-subtle)",
            }}
          >
            refreshTask: {phase >= 2 && phase <= 3 ? "Task<Token>" : "nil"}
          </div>
          <div className="mt-1 rounded-md bg-bg px-2 py-1 font-mono text-[10px] text-fg-subtle">
            token: {phase >= 4 ? "fresh ✓" : phase >= 2 ? "expired" : "cached"}
          </div>
        </div>
        <Wire
          active={phase === 2 || phase === 3 || phase === 4}
          color={accent}
          reduce={!!reduce}
        />
        <div
          className="rounded-xl border bg-bg px-3 py-3 text-center transition-colors duration-500"
          style={{
            borderColor:
              phase >= 2 && phase <= 4 ? accent : "var(--line-strong)",
          }}
        >
          <div className="text-xs font-semibold">Auth server</div>
          <div className="font-mono text-[10px] text-fg-muted">
            {phase >= 2 && phase <= 3
              ? "POST /refresh"
              : phase === 4
                ? "201 token"
                : "—"}
          </div>
          {phase >= 2 ? (
            <div
              className="mt-1 font-mono text-[10px]"
              style={{ color: accent }}
            >
              calls: 1
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
        <div aria-live="polite" className="max-w-md">
          <div className="font-mono text-[10px] text-fg-subtle">
            {phase + 1}/{phases.length} · {phases[phase].title}
          </div>
          <p className="text-[13px] text-fg-muted">{phases[phase].detail}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (done) setPhase(0);
            setRunning(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-xs font-medium text-bg"
        >
          {done ? (
            <RotateCcw size={12} aria-hidden />
          ) : (
            <Play size={12} aria-hidden />
          )}
          {done ? "Replay" : active ? "Running…" : "Simulate"}
        </button>
      </div>
    </div>
  );
}

function Wire({
  active,
  color,
  reduce,
}: {
  active: boolean;
  color: string;
  reduce: boolean;
}) {
  return (
    <div
      className="relative h-px w-6 sm:w-10"
      aria-hidden
      style={{ background: active ? color : "var(--line-strong)" }}
    >
      {active && !reduce ? (
        <motion.span
          className="absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full"
          style={{ background: color }}
          initial={{ left: "0%" }}
          animate={{ left: ["0%", "100%"] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      ) : null}
    </div>
  );
}
