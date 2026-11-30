"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Diagram } from "@/components/diagrams/diagram";
import { topics } from "@/components/diagrams/registry";

const featured = ["mvvm-coordinator", "swift-concurrency", "token-refresh", "networking"];

/** Accessible tabs (WAI-ARIA pattern: arrow keys, Home/End) over a few featured diagrams. */
export function Engineering() {
  const items = featured.map((id) => topics.find((t) => t.id === id)!);
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const focus = (i: number) => {
    const n = (i + items.length) % items.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Engineering topics" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface-1 p-1">
          {items.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={i === active}
              aria-controls={`panel-${t.id}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") focus(i + 1);
                if (e.key === "ArrowLeft") focus(i - 1);
                if (e.key === "Home") focus(0);
                if (e.key === "End") focus(items.length - 1);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors ${
                i === active ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>
        <Link href="/lab/" className="group inline-flex items-center gap-2 text-sm font-medium text-accent">
          All {topics.length} topics in the Lab <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      {items.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={i !== active}
          className="mt-6"
        >
          {i === active ? (
            <>
              <p className="mb-5 max-w-2xl text-fg-muted">{t.summary}</p>
              <Diagram id={t.id} />
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}
