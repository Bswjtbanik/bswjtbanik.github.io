"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  ChevronDown,
  ChevronRight,
  Circle,
  FileCode2,
  Folder,
  Hammer,
  Play,
  Smartphone,
  Square,
  TerminalSquare,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import type { Project } from "@/content/schema";
import { ArchitectureFlow } from "../shared/architecture-flow";
import { TokenRefreshViz } from "../shared/token-refresh-viz";
import {
  careerSource,
  engineeringFiles,
  profileSource,
  projectSource,
} from "./source";

type FileRef =
  | { kind: "profile"; name: "Profile.swift" }
  | { kind: "career"; name: "Career.swift" }
  | { kind: "project"; name: string; project: Project }
  | { kind: "eng"; name: keyof typeof engineeringFiles };

const files: { group: string; items: FileRef[] }[] = [
  {
    group: "About",
    items: [
      { kind: "profile", name: "Profile.swift" },
      { kind: "career", name: "Career.swift" },
    ],
  },
  {
    group: "Apps",
    items: projects.map((p) => ({
      kind: "project" as const,
      name: `${p.name.value.replace(/\s/g, "")}.swift`,
      project: p,
    })),
  },
  {
    group: "Engineering",
    items: [
      { kind: "eng", name: "MVVMCoordinator.swift" },
      { kind: "eng", name: "TokenRefresh.swift" },
    ],
  },
];

const sourceFor = (f: FileRef) => {
  switch (f.kind) {
    case "profile":
      return profileSource();
    case "career":
      return careerSource();
    case "project":
      return projectSource(f.project);
    case "eng":
      return engineeringFiles[f.name];
  }
};

type Log = { id: number; text: string; tone?: "ok" | "warn" | "dim" };
type Pane = "code" | "preview" | "files";

export function EngineeringOS() {
  const reduce = useReducedMotion();
  const [file, setFile] = useState<FileRef>(files[0].items[0]);
  const [logs, setLogs] = useState<Log[]>([
    { id: 0, text: "Portfolio.xcodeproj opened", tone: "dim" },
  ]);
  const [building, setBuilding] = useState(false);
  const [launched, setLaunched] = useState(0);
  const [pane, setPane] = useState<Pane>("code");
  const [open, setOpen] = useState<Record<string, boolean>>({
    About: true,
    Apps: true,
    Engineering: true,
  });
  const logId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const log = useCallback((text: string, tone?: Log["tone"]) => {
    setLogs((l) => [...l.slice(-40), { id: ++logId.current, text, tone }]);
  }, []);

  const run = useCallback(
    (target: FileRef) => {
      timers.current.forEach(clearTimeout);
      timers.current = [setTimeout(() => setBuilding(true), 0)];
      const steps: [string, Log["tone"]?][] = [
        [`▸ Compiling ${target.name}`, "dim"],
        ["▸ Linking Portfolio", "dim"],
        ["▸ Signing Portfolio.app", "dim"],
        ["✓ Build Succeeded", "ok"],
        [
          target.kind === "project"
            ? `▸ Launching ${target.project.name.value} (illustrative) on Simulator`
            : "▸ Updating canvas",
          "dim",
        ],
      ];
      steps.forEach(([t, tone], i) => {
        timers.current.push(
          setTimeout(
            () => {
              log(t, tone);
              if (i === steps.length - 1) {
                setBuilding(false);
                setLaunched((n) => n + 1);
              }
            },
            (reduce ? 60 : 380) * (i + 1),
          ),
        );
      });
    },
    [log, reduce],
  );

  useEffect(() => {
    run(files[0].items[0]);
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, [run]);

  const select = (f: FileRef) => {
    setFile(f);
    setPane("code");
    log(`Indexing ${f.name}`, "dim");
    run(f);
  };

  const wideCanvas = file.kind === "eng";
  const code = useMemo(() => sourceFor(file), [file]);

  return (
    <main id="main" className="flex min-h-[100svh] flex-col bg-bg text-fg">
      {/* Masthead */}
      <header className="mx-auto flex w-full max-w-[1600px] flex-wrap items-end justify-between gap-x-10 gap-y-3 px-4 pt-6 pb-5 sm:px-6 lg:pt-8">
        <div>
          <p className="type-eyebrow">
            <Claim c={profile.title} /> · <Claim c={profile.location} />
          </p>
          <h1 className="type-display mt-2 text-[clamp(2.6rem,6vw,5.2rem)]">
            <Claim c={profile.name} />
          </h1>
        </div>
        <p className="max-w-md pb-2 text-fg-muted lg:text-lg">
          A career, compiled. Browse the source, run the apps, and step through
          the architecture behind them.
        </p>
      </header>

      {/* Window */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 px-2 pb-16 sm:px-6 sm:pb-6">
        <section
          aria-label="Portfolio workspace"
          className="flex min-h-[640px] w-full flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface-1 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.8)] lg:h-[calc(100svh-190px)] lg:min-h-[600px]"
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
              onClick={() => run(file)}
              disabled={building}
              aria-label={`Run ${file.name}`}
              className="ml-2 grid size-8 place-items-center rounded-md text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg disabled:opacity-50"
            >
              <Play size={16} fill="currentColor" aria-hidden />
            </button>
            <span
              className="hidden size-8 place-items-center text-fg-subtle sm:grid"
              aria-hidden
            >
              <Square size={13} fill="currentColor" />
            </span>
            <div className="hidden items-center gap-1.5 rounded-md bg-surface-3 px-2.5 py-1 font-mono text-[11px] text-fg-muted md:flex">
              <Smartphone size={12} aria-hidden /> Portfolio{" "}
              <ChevronRight size={11} aria-hidden /> iPhone Simulator
            </div>
            <div className="mx-auto flex min-w-0 items-center gap-2 rounded-md border border-line bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
              {building ? (
                <>
                  <Hammer
                    size={12}
                    className="shrink-0 animate-pulse text-accent"
                    aria-hidden
                  />{" "}
                  <span className="truncate">Building {file.name}…</span>
                </>
              ) : (
                <>
                  <Circle
                    size={8}
                    className="shrink-0 fill-success text-success"
                    aria-hidden
                  />
                  <span className="truncate">
                    Build Succeeded · {file.name}
                  </span>
                </>
              )}
            </div>
            <span className="hidden font-mono text-[11px] text-fg-subtle lg:block">
              ▶ to run
            </span>
          </div>

          {/* Mobile pane switcher */}
          <div
            className="flex shrink-0 gap-1 border-b border-line p-1.5 lg:hidden"
            role="tablist"
            aria-label="Workspace panes"
          >
            {(["files", "code", "preview"] as Pane[]).map((p) => (
              <button
                key={p}
                role="tab"
                type="button"
                aria-selected={pane === p}
                onClick={() => setPane(p)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize ${pane === p ? "bg-surface-3 text-fg" : "text-fg-muted"}`}
              >
                {p === "preview"
                  ? "Canvas"
                  : p === "files"
                    ? "Navigator"
                    : "Source"}
              </button>
            ))}
          </div>

          <div
            className={`grid min-h-0 flex-1 grid-cols-1 ${wideCanvas ? "lg:grid-cols-[240px_minmax(0,1fr)_minmax(0,1.15fr)]" : "lg:grid-cols-[240px_minmax(0,1fr)_minmax(340px,0.7fr)]"}`}
          >
            {/* Navigator */}
            <nav
              aria-label="Project navigator"
              className={`min-h-0 overflow-y-auto border-r border-line bg-surface-1 p-2 ${pane === "files" ? "block" : "hidden"} lg:block`}
            >
              <p className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold">
                <Folder size={13} className="text-accent" aria-hidden />{" "}
                Portfolio
              </p>
              {files.map((g) => (
                <div key={g.group} className="mt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setOpen((o) => ({ ...o, [g.group]: !o[g.group] }))
                    }
                    aria-expanded={open[g.group]}
                    className="flex w-full items-center gap-1 rounded px-2 py-1 text-left text-xs text-fg-muted hover:text-fg"
                  >
                    {open[g.group] ? (
                      <ChevronDown size={12} aria-hidden />
                    ) : (
                      <ChevronRight size={12} aria-hidden />
                    )}
                    <Folder size={12} aria-hidden /> {g.group}
                  </button>
                  {open[g.group] ? (
                    <ul>
                      {g.items.map((f) => {
                        const active = f.name === file.name;
                        return (
                          <li key={f.name}>
                            <button
                              type="button"
                              onClick={() => select(f)}
                              aria-current={active ? "true" : undefined}
                              className={`flex w-full items-center gap-2 rounded-md py-1 pr-2 pl-7 text-left font-mono text-[12px] transition-colors ${
                                active
                                  ? "bg-accent-fill text-accent-fg"
                                  : "text-fg-muted hover:bg-surface-3 hover:text-fg"
                              }`}
                            >
                              <FileCode2
                                size={12}
                                className={active ? "" : "text-swift"}
                                aria-hidden
                              />
                              <span className="truncate">{f.name}</span>
                              {f.kind === "project" ? (
                                <span
                                  className="ml-auto size-1.5 shrink-0 rounded-full"
                                  style={{ background: f.project.accent }}
                                  aria-hidden
                                />
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              ))}
            </nav>

            {/* Editor */}
            <div
              className={`min-h-0 min-w-0 flex-col bg-[var(--code-bg)] ${pane === "code" ? "flex" : "hidden"} lg:flex`}
            >
              <div className="flex h-9 shrink-0 items-center border-b border-line">
                <span className="flex h-full items-center gap-2 border-r border-line bg-surface-1 px-4 font-mono text-[12px]">
                  <FileCode2 size={12} className="text-swift" aria-hidden />{" "}
                  {file.name}
                </span>
              </div>
              <div
                className="min-h-0 flex-1 overflow-auto p-4 sm:p-5"
                tabIndex={0}
                aria-label={`${file.name} source`}
              >
                <SwiftCode
                  key={file.name}
                  code={code}
                  typing
                  speed={4}
                  startDelay={80}
                  className="text-[12px] sm:text-[13px]"
                />
              </div>
            </div>

            {/* Canvas */}
            <div
              className={`relative min-h-[560px] min-w-0 flex-col border-l border-line bg-surface-1 ${pane === "preview" ? "flex" : "hidden"} lg:flex lg:min-h-0`}
            >
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-line px-4">
                <span className="font-mono text-[11px] text-fg-muted">
                  Canvas · {canvasLabel(file)}
                </span>
                <span className="font-mono text-[10px] text-fg-subtle">
                  {file.kind === "project" ? "illustrative wireframe" : "live"}
                </span>
              </div>
              <div
                className="grid-texture pointer-events-none absolute inset-0 top-9 opacity-40"
                aria-hidden
              />
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 [container-type:size] sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={
                      file.kind === "project"
                        ? `${file.name}-${launched}`
                        : file.name
                    }
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96, y: 10 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="flex w-full justify-center"
                  >
                    <Canvas file={file} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Console */}
          <div
            className="h-28 shrink-0 border-t border-line bg-bg sm:h-32"
            role="log"
            aria-label="Build console"
            aria-live="polite"
          >
            <div className="flex h-7 items-center gap-2 border-b border-line px-4 font-mono text-[11px] text-fg-subtle">
              <TerminalSquare size={12} aria-hidden /> Console
            </div>
            <ConsoleLines logs={logs} />
          </div>
        </section>
      </div>
    </main>
  );
}

function canvasLabel(f: FileRef) {
  if (f.kind === "project") return f.project.name.value;
  if (f.kind === "eng") return f.name.replace(".swift", "");
  return f.kind === "profile" ? "Profile" : "Career";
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
      aria-label="Console output"
      className="h-[calc(100%-1.75rem)] overflow-y-auto px-4 py-2 font-mono text-[11px] leading-5"
    >
      {logs.map((l) => (
        <div
          key={l.id}
          className={
            l.tone === "ok"
              ? "text-success"
              : l.tone === "warn"
                ? "text-swift"
                : "text-fg-muted"
          }
        >
          {l.text}
        </div>
      ))}
    </div>
  );
}

function Canvas({ file }: { file: FileRef }) {
  if (file.kind === "project") return <ProjectCanvas project={file.project} />;
  if (file.kind === "eng")
    return (
      <div className="w-full max-w-[640px]">
        {file.name === "TokenRefresh.swift" ? (
          <TokenRefreshViz />
        ) : (
          <ArchitectureFlow stacked />
        )}
      </div>
    );
  if (file.kind === "career") return <CareerCanvas />;
  return (
    <IPhone
      width="min(270px, 70cqw, 40cqh)"
      interactive
      label="Profile summary card"
      glow="var(--accent)"
    >
      <ProfileScreen />
    </IPhone>
  );
}

function ProjectCanvas({ project }: { project: Project }) {
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col items-center gap-2">
      <IPhone
        width="min(270px, 70cqw, 37cqh)"
        interactive
        glow={project.accent}
        label={`${project.name.value} — illustrative wireframe`}
      >
        <SwipeableScreens project={project} index={i} onIndexChange={setI} />
      </IPhone>
      <ScreenDots project={project} index={i} onChange={setI} />
    </div>
  );
}

function ProfileScreen() {
  return (
    <div className="flex h-full flex-col bg-black px-[1.3em] pt-[4em] text-white">
      <div className="grid size-[5em] place-items-center rounded-full bg-gradient-to-br from-[#0a84ff] to-[#5e5ce6] text-[1.6em] font-semibold">
        BB
      </div>
      <div className="mt-[1em] text-[2em] leading-tight font-bold tracking-tight">
        {profile.name.value}
      </div>
      <div className="mt-[0.3em] text-[1em] text-[#8e8e93]">
        {profile.title.value}
      </div>
      <div className="mt-[1.4em] grid gap-[0.5em]">
        {[
          ["Experience", `${profile.experienceYears.value} years`],
          ["Now", profile.currentCompany.value],
          ["Based in", profile.location.value],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex justify-between rounded-[0.8em] bg-[#1c1c1e] px-[0.9em] py-[0.8em] text-[0.95em]"
          >
            <span className="text-[#8e8e93]">{k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CareerCanvas() {
  return (
    <ol className="w-full max-w-md space-y-3">
      {experience.map((r, i) => (
        <motion.li
          key={r.company.value}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 + i * 0.12 }}
          className="rounded-2xl border border-line bg-bg p-4"
        >
          <p className="font-mono text-[11px] text-fg-subtle">
            <Claim c={r.start} /> — <Claim c={r.end} />
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight">
            <Claim c={r.company} />
          </p>
          <p className="text-sm text-fg-muted">
            <Claim c={r.title} />
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {r.stack.map((s) => (
              <li
                key={s}
                className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-fg-muted"
              >
                {s}
              </li>
            ))}
          </ul>
        </motion.li>
      ))}
    </ol>
  );
}
