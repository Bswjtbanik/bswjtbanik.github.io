"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { C } from "@/components/content/claim";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { IPhone } from "./iphone";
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
  const dialog = useRef<HTMLDialogElement>(null);
  const n = shots.length;
  const go = (k: number) => setI(((k % n) + n) % n);
  const shot = shots[i];
  const aspect = shots[0].width / shots[0].height;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (full && !d.open) d.showModal();
    if (!full && d.open) d.close();
  }, [full]);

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
            <motion.div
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
            </motion.div>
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
          <button type="button" onClick={() => setFull(true)} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium hover:bg-surface-2">
            <Expand size={14} aria-hidden /> View full screen
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setFull(false)}
        onKeyDown={keys}
        onClick={(e) => e.target === e.currentTarget && setFull(false)}
        aria-label={`${name} screenshot ${i + 1} of ${n}`}
        className="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-black/90 backdrop:backdrop-blur-sm"
      >
        {full ? (
        <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
          <picture className="pointer-events-auto min-h-0">
            <source srcSet={shot.avif} type="image/avif" />
            <img src={shot.webp} alt={shot.alt} width={shot.width} height={shot.height} className="max-h-[82dvh] w-auto rounded-2xl object-contain" />
          </picture>
          <p className="pointer-events-auto rounded-full bg-black/80 px-4 py-1.5 text-center text-sm text-white">
            {shot.caption?.text ?? shot.alt} · {i + 1} / {n}
          </p>
        </div>
        ) : null}
        <button type="button" onClick={() => setFull(false)} aria-label="Close full-screen view" className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
          <X size={20} aria-hidden />
        </button>
        {n > 1 ? (
          <>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous screenshot" className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next screenshot" className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <ChevronRight size={22} aria-hidden />
            </button>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
