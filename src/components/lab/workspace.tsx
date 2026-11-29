"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronRight, Circle, FileCode2, FileText, Folder, Hammer, Play, Smartphone, Square, TerminalSquare } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SwiftCode } from "@/components/code/swift-code";
import { C } from "@/components/content/claim";
import { Diagram } from "@/components/diagrams/diagram";
import { topics, type Topic } from "@/components/diagrams/registry";
import type { PublicLabItem } from "@/content/public";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Entry = { id: string; file: string; group: string; kind: "topic"; topic: Topic } | { id: string; file: string; group: string; kind: "item"; item: PublicLabItem };
type Log = { id: number; text: string; tone?: "ok" | "dim" };
type Pane = "files" | "code" | "canvas";

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** Xcode-inspired Engineering Playground (Concept B), driven by the topic registry. */
export function Workspace({ items }: { items: PublicLabItem[] }) {
  const reduce = useReducedMotion();
  const entries: Entry[] = useMemo(
    () => [
      ...topics.map((t) => ({ id: t.id, file: t.file, group: t.group, kind: "topic" as const, topic: t })),
      ...items.map((item, i) => ({
        id: `${item.kind}-${i}`,
        file: `${item.title.text.replace(/[^\w]+/g, "") || "Item"}.md`,
        group: item.kind === "github" ? "Open source" : "Experiments",
        kind: "item" as const,
        item,
      })),
    ],
    [items],
  );
  const groups = [...new Set(entries.map((e) => e.group))];

  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const selected = entries.find((e) => e.id === hash) ?? entries[0];
  const select = (e: Entry) => {
    history.replaceState(null, "", `#${e.id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    setPane("canvas");
  };

  const [pane, setPane] = useState<Pane>("canvas");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [logs, setLogs] = useState<Log[]>([{ id: 0, text: "Lab.xcworkspace opened", tone: "dim" }]);
  const [building, setBuilding] = useState(false);
  const logId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const run = useCallback(
    (e: Entry) => {
      timers.current.forEach(clearTimeout);
      timers.current = [setTimeout(() => setBuilding(true), 0)];
      const steps: [string, Log["tone"]][] = [
        [`▸ Compiling ${e.file}`, "dim"],
        ["▸ Linking Lab", "dim"],
        ["✓ Build Succeeded", "ok"],
        ["▸ Updating canvas", "dim"],
      ];
      steps.forEach(([text, tone], i) =>
        timers.current.push(
          setTimeout(
            () => {
              setLogs((l) => [...l.slice(-30), { id: ++logId.current, text, tone }]);
              if (i === steps.length - 1) setBuilding(false);
            },
            (reduce ? 40 : 320) * (i + 1),
          ),
        ),
      );
    },
    [reduce],
  );

  useEffect(() => {
    run(selected);
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, [selected, run]);

  const source =
    selected.kind === "topic"
      ? selected.topic.code
      : `// ${selected.item.title.text}\n// ${selected.item.summary?.text ?? ""}\n// ${selected.item.url?.text ?? ""}`;

  return (
    <section
      aria-label="Engineering Playground"
      className="flex min-h-[680px] w-full flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface-1 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.75)] xl:h-[calc(100svh-290px)] xl:min-h-[600px]"
    >
      {/* Toolbar */}
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-surface-2 px-3 sm:px-4">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <button
          type="button"
          onClick={() => run(selected)}
          disabled={building}
          aria-label={`Build ${selected.file}`}
          className="ml-2 grid size-8 place-items-center rounded-md text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg disabled:opacity-50"
        >
          <Play size={16} fill="currentColor" aria-hidden />
        </button>
        <span className="hidden size-8 place-items-center text-fg-subtle sm:grid" aria-hidden>
          <Square size={13} fill="currentColor" />
        </span>
        <div className="hidden items-center gap-1.5 rounded-md bg-surface-3 px-2.5 py-1 font-mono text-[11px] text-fg-muted md:flex">
          <Smartphone size={12} aria-hidden /> Lab <ChevronRight size={11} aria-hidden /> Canvas
        </div>
        <div className="mx-auto flex min-w-0 items-center gap-2 rounded-md border border-line bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
          {building ? (
            <>
              <Hammer size={12} className="shrink-0 animate-pulse text-accent" aria-hidden />
              <span className="truncate">Building {selected.file}…</span>
            </>
          ) : (
            <>
              <Circle size={8} className="shrink-0 fill-success text-success" aria-hidden />
              <span className="truncate">Build Succeeded · {selected.file}</span>
            </>
          )}
        </div>
      </div>

      {/* Pane switcher below xl */}
      <div className="flex shrink-0 gap-1 border-b border-line p-1.5 xl:hidden" role="tablist" aria-label="Workspace panes">
        {(["files", "code", "canvas"] as Pane[]).map((p) => (
          <button
            key={p}
            role="tab"
            type="button"
            aria-selected={pane === p}
            onClick={() => setPane(p)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium ${pane === p ? "bg-surface-3 text-fg" : "text-fg-muted"}`}
          >
            {p === "files" ? "Navigator" : p === "code" ? "Source" : "Canvas"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[230px_minmax(0,0.95fr)_minmax(0,1.2fr)]">
        {/* Navigator */}
        <nav aria-label="Lab navigator" className={`min-h-0 overflow-y-auto border-r border-line p-2 ${pane === "files" ? "block" : "hidden"} xl:block`}>
          <p className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold">
            <Folder size={13} className="text-accent" aria-hidden /> Lab
          </p>
          {groups.map((g) => {
            const isOpen = open[g] ?? true;
            return (
              <div key={g} className="mt-1">
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [g]: !isOpen }))}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-1 rounded px-2 py-1 text-left text-xs text-fg-muted hover:text-fg"
                >
                  {isOpen ? <ChevronDown size={12} aria-hidden /> : <ChevronRight size={12} aria-hidden />}
                  <Folder size={12} aria-hidden /> {g}
                </button>
                {isOpen ? (
                  <ul>
                    {entries
                      .filter((e) => e.group === g)
                      .map((e) => {
                        const active = e.id === selected.id;
                        return (
                          <li key={e.id}>
                            <button
                              type="button"
                              onClick={() => select(e)}
                              aria-current={active ? "true" : undefined}
                              className={`flex w-full items-center gap-2 rounded-md py-1 pr-2 pl-7 text-left font-mono text-[12px] transition-colors ${
                                active ? "bg-accent-fill text-accent-fg" : "text-fg-muted hover:bg-surface-3 hover:text-fg"
                              }`}
                            >
                              {e.kind === "topic" ? (
                                <FileCode2 size={12} className={active ? "" : "text-swift"} aria-hidden />
                              ) : (
                                <FileText size={12} aria-hidden />
                              )}
                              <span className="truncate">{e.file}</span>
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </nav>

        {/* Source */}
        <div className={`min-h-[420px] min-w-0 flex-col bg-[var(--code-bg)] ${pane === "code" ? "flex" : "hidden"} xl:flex xl:min-h-0`}>
          <div className="flex h-9 shrink-0 items-center border-b border-line">
            <span className="flex h-full items-center gap-2 border-r border-line bg-surface-1 px-4 font-mono text-[12px]">
              <FileCode2 size={12} className="text-swift" aria-hidden /> {selected.file}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-5" tabIndex={0} aria-label={`${selected.file} source`}>
            <SwiftCode
              key={selected.id}
              code={source}
              language={selected.kind === "topic" ? selected.topic.language : "swift"}
              typing
              speed={3}
              startDelay={60}
              className="text-[12px] sm:text-[12.5px]"
            />
          </div>
        </div>

        {/* Canvas */}
        <div className={`relative min-h-[560px] min-w-0 flex-col border-l border-line ${pane === "canvas" ? "flex" : "hidden"} xl:flex xl:min-h-0`}>
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-line px-4">
            <span className="font-mono text-[11px] text-fg-muted">Canvas · {selected.kind === "topic" ? selected.topic.title : selected.group}</span>
            <span className="font-mono text-[10px] text-fg-subtle">original example</span>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6" tabIndex={-1}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selected.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {selected.kind === "topic" ? (
                  <>
                    <h2 className="text-2xl font-semibold tracking-tight">{selected.topic.title}</h2>
                    <p className="mt-1.5 mb-5 text-fg-muted">{selected.topic.summary}</p>
                    <Diagram id={selected.topic.id} stacked />
                  </>
                ) : (
                  <article className="rounded-3xl border border-line bg-bg p-6">
                    <p className="type-eyebrow">{selected.group}</p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                      <C p={selected.item.title} />
                    </h2>
                    <p className="mt-3 text-fg-muted">
                      <C p={selected.item.summary} />
                    </p>
                    <p className="mt-4 font-mono text-xs">
                      <C p={selected.item.url} />
                    </p>
                  </article>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Console */}
      <div className="h-24 shrink-0 border-t border-line bg-bg sm:h-28">
        <div className="flex h-7 items-center gap-2 border-b border-line px-4 font-mono text-[11px] text-fg-subtle">
          <TerminalSquare size={12} aria-hidden /> Console
        </div>
        <ConsoleLines logs={logs} />
      </div>
    </section>
  );
}

function ConsoleLines({ logs }: { logs: Log[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [logs]);
  return (
    <div
      ref={ref}
      tabIndex={0}
      role="log"
      aria-label="Build console"
      className="h-[calc(100%-1.75rem)] overflow-y-auto px-4 py-2 font-mono text-[11px] leading-5"
    >
      {logs.map((l) => (
        <div key={l.id} className={l.tone === "ok" ? "text-success" : "text-fg-muted"}>
          {l.text}
        </div>
      ))}
    </div>
  );
}
