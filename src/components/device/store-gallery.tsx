"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";

/** The full-screen viewer's code loads the first time it is opened. */
const Lightbox = dynamic(() => import("./lightbox").then((m) => m.Lightbox), { ssr: false });
import { srcSet, type Shot } from "./media";

/**
 * App Store listing screenshots, presented the way the App Store does: a horizontally scrolling
 * rail of rounded cards. These are the publisher's marketing images (with their own device frames
 * and headlines), so they are shown exactly as published — never cropped or put inside another frame.
 * Each opens in the full-screen viewer.
 */
export function StoreGallery({ shots, name }: { shots: Shot[]; name: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [i, setI] = useState(0);
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div>
      <ul
        ref={rail}
        className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-1 pb-4 [scrollbar-width:thin]"
        aria-label={`${name} App Store screenshots. Use left and right arrow keys to move between them.`}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          const buttons = [...(rail.current?.querySelectorAll("button") ?? [])];
          const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next = buttons[Math.max(0, Math.min(buttons.length - 1, (at < 0 ? 0 : at) + (e.key === "ArrowRight" ? 1 : -1)))];
          if (next) {
            e.preventDefault();
            next.focus();
            next.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
          }
        }}
      >
        {shots.map((s, k) => (
          <li key={s.webp} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => {
                setI(k);
                setUsed(true);
                setOpen(true);
              }}
              className="group relative block overflow-hidden rounded-[1.4rem] border border-line bg-surface-2 transition-transform duration-300 hover:-translate-y-1"
              style={{ width: "clamp(150px, 38vw, 220px)", aspectRatio: `${s.width} / ${s.height}` }}
            >
              <span className="sr-only">Open full screen: </span>
              <picture>
                <source srcSet={srcSet(s, "avif")} sizes="220px" type="image/avif" />
                <img src={s.webp} srcSet={srcSet(s, "webp")} sizes="220px" alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" draggable={false} className="block h-full w-full object-cover" />
              </picture>
              {!s.approved ? (
                <span className="absolute inset-x-2 bottom-2 rounded-full border border-dashed border-swift/70 bg-black/75 px-2 py-0.5 text-center font-mono text-[10px] text-swift">
                  {s.excluded ? "Excluded · personal data" : "Preview · permission pending"}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {shots.length > 2 ? (
        <div className="mt-2 hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll screenshots left" className="grid size-10 place-items-center rounded-full border border-line-strong hover:bg-surface-2">
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll screenshots right" className="grid size-10 place-items-center rounded-full border border-line-strong hover:bg-surface-2">
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      ) : null}
      {used ? <Lightbox shots={shots} index={i} open={open} name={name} onIndex={setI} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
