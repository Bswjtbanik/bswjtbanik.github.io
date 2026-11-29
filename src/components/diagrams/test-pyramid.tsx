"use client";

import { useState } from "react";

/** Interactive testing pyramid. Original, generic guidance. */
const levels = [
  {
    name: "UI tests",
    share: "Few",
    what: "Critical journeys only — sign-in, checkout, payment confirmation. Launch arguments stub the network so runs are deterministic.",
    tools: "XCUITest",
  },
  {
    name: "Snapshot & integration",
    share: "Some",
    what: "Screens rendered from fixed view-model states in light, dark and large Dynamic Type. Integration tests exercise real decoding against recorded fixtures.",
    tools: "Snapshot testing · URLProtocol stubs",
  },
  {
    name: "Unit tests",
    share: "Many",
    what: "View models, use cases, formatters and reducers. Fast, isolated, run on every commit. Concurrency tested with async tests and fakes that count calls.",
    tools: "XCTest · Swift Testing",
  },
];

export function TestPyramid({ accent = "var(--accent)", stacked = false }: { accent?: string; stacked?: boolean }) {
  const [active, setActive] = useState(2);
  const l = levels[active];
  return (
    <div className={`grid gap-4 ${stacked ? "" : "lg:grid-cols-[1.45fr_1fr] lg:gap-5"}`}>
      <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl border border-line bg-surface-1 p-6 sm:aspect-[16/10]">
        <div aria-hidden className="grid-texture absolute inset-0 opacity-50" />
        {levels.map((lv, i) => {
          const width = 38 + i * 26;
          const on = i === active;
          return (
            <button
              key={lv.name}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={on}
              className="relative flex h-[22%] items-center justify-center rounded-xl border text-sm font-semibold transition-all duration-500 sm:text-base"
              style={{
                width: `${width}%`,
                borderColor: on ? accent : "var(--line-strong)",
                background: on ? `color-mix(in srgb, ${accent} 16%, var(--bg))` : "var(--bg)",
              }}
            >
              {lv.name}
              <span className="ml-2 font-mono text-[10px] font-normal text-fg-subtle">{lv.share}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-line bg-surface-1 p-6" aria-live="polite">
        <div>
          <p className="type-eyebrow">{l.share} · select a layer</p>
          <h4 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{l.name}</h4>
          <p className="mt-2 text-[15px] text-fg-muted">{l.what}</p>
        </div>
        <p className="font-mono text-xs text-fg-subtle">{l.tools}</p>
      </div>
    </div>
  );
}
