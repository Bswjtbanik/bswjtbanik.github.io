"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

const SWIPE = 50;
import { srcSet, type Shot } from "./media";

/**
 * Full-screen image viewer on the native <dialog> (focus trap, Esc to close, focus returns to the
 * opener). Arrow keys and buttons browse. The image renders only while open, so a closed viewer
 * never downloads full-size files.
 */
export function Lightbox({
  shots,
  index,
  open,
  name,
  onIndex,
  onClose,
}: {
  shots: Shot[];
  index: number;
  open: boolean;
  name: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const n = shots.length;
  const shot = shots[index];
  const go = (k: number) => onIndex(((k % n) + n) % n);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={`${name} screenshot ${index + 1} of ${n}`}
      className="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-black/90 backdrop:backdrop-blur-sm"
    >
      {open ? (
        <div
          className="pointer-events-none flex h-full touch-pan-y flex-col items-center justify-center gap-4 p-4 sm:p-8"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerCancel={() => (startX.current = null)}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > SWIPE) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          <picture key={index} className="anim-fade pointer-events-auto min-h-0">
            <source srcSet={srcSet(shot, "avif")} sizes="100vw" type="image/avif" />
            <img src={shot.webp} srcSet={srcSet(shot, "webp")} sizes="100vw" alt={shot.alt} width={shot.width} height={shot.height} draggable={false} className="max-h-[82dvh] w-auto rounded-2xl object-contain select-none" />
          </picture>
          <p className="pointer-events-auto rounded-full bg-black/80 px-4 py-1.5 text-center text-sm text-white">
            {shot.caption?.text ?? shot.alt} · {index + 1} / {n}
            {shot.excluded ? " · excluded from the published site: personal data" : !shot.approved ? " · preview only, permission pending" : ""}
          </p>
        </div>
      ) : null}
      <button type="button" onClick={onClose} aria-label="Close full-screen view" className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <X size={20} aria-hidden />
      </button>
      {n > 1 ? (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous screenshot" className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next screenshot" className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <ChevronRight size={22} aria-hidden />
          </button>
        </>
      ) : null}
    </dialog>
  );
}
