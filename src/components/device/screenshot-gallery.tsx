"use client";

import { AnimatePresence, m } from "motion/react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useState } from "react";
import { C } from "@/components/content/claim";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { IPhone } from "./iphone";
import dynamic from "next/dynamic";

/** The full-screen viewer's code loads the first time it is opened. */
const Lightbox = dynamic(() => import("./lightbox").then((m) => m.Lightbox), { ssr: false });
import type { Shot } from "./media";
import { ShotImage } from "./shot-image";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * App Store–style screenshot gallery: a large device you can swipe, a rail of thumbnails for direct
 * switching, captions, and a full-screen viewer (native <dialog>: focus trap, Esc to close, arrow
 * keys to browse). Screenshots are shown exactly as supplied.
 */
export function ScreenshotGallery({ shots, name, accent }: { shots: Shot[]; name: string; accent: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const [used, setUsed] = useState(false); // viewer stays mounted after first open so focus returns on close
  const n = shots.length;
  const go = (k: number) => setI(((k % n) + n) % n);
  const shot = shots[i];
  const aspect = shots[0].width / shots[0].height;

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-14">
      <div
        className="mx-auto"
        role="group"
        aria-roledescription="carousel"
        aria-label={`${name} screenshots`}
        tabIndex={0}
        onKeyDown={keys}
      >
        <IPhone width="min(300px, 70vw)" interactive glow={accent} screenAspect={aspect} label={shot.alt}>
          <AnimatePresence initial={false} mode="popLayout">
            <m.div
              key={i}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -36 }}
              transition={{ duration: reduce ? 0.01 : 0.45, ease }}
              drag={reduce || n < 2 ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) go(i + 1);
                else if (info.offset.x > 50) go(i - 1);
              }}
            >
              <ShotImage shot={shot} />
            </m.div>
          </AnimatePresence>
        </IPhone>
      </div>

      <div className="min-w-0">
        <p className="font-mono text-[11px] text-fg-subtle" aria-live="polite">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </p>
        <p className="mt-3 min-h-[3.5rem] text-2xl font-semibold tracking-tight">
          {shot.caption ? <C p={shot.caption} /> : shot.kind === "home" ? "Home screen" : `Screen ${i + 1}`}
        </p>
        {n > 1 ? (
          <ul className="mt-6 flex gap-3 overflow-x-auto pb-2" aria-label="Choose a screenshot">
            {shots.map((s, k) => (
              <li key={s.webp} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Show ${s.caption?.text ?? s.alt}`}
                  aria-current={k === i}
                  className="block overflow-hidden rounded-xl border-2 transition-[transform,border-color] duration-300 hover:-translate-y-0.5"
                  style={{ borderColor: k === i ? accent : "transparent", width: 64, aspectRatio: `${s.width} / ${s.height}` }}
                >
                  <ShotImage shot={{ ...s, approved: true }} sizes="64px" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-2">
          {n > 1 ? (
            <>
              <button type="button" onClick={() => go(i - 1)} aria-label="Previous screenshot" className="grid size-10 place-items-center rounded-full border border-line-strong hover:bg-surface-2">
                <ChevronLeft size={18} aria-hidden />
              </button>
              <button type="button" onClick={() => go(i + 1)} aria-label="Next screenshot" className="grid size-10 place-items-center rounded-full border border-line-strong hover:bg-surface-2">
                <ChevronRight size={18} aria-hidden />
              </button>
            </>
          ) : null}
          <button type="button" onClick={() => {
              setUsed(true);
              setFull(true);
            }} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium hover:bg-surface-2">
            <Expand size={14} aria-hidden /> View full screen
          </button>
        </div>
      </div>

      {used ? <Lightbox shots={shots} index={i} open={full} name={name} onIndex={setI} onClose={() => setFull(false)} /> : null}
    </div>
  );
}
