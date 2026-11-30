"use client";

import dynamic from "next/dynamic";
import { InView } from "@/components/ui/in-view";
import type { Shot } from "./media";

const StoreGallery = dynamic(() => import("./store-gallery").then((m) => m.StoreGallery), { ssr: false });
const ScreenshotGallery = dynamic(() => import("./screenshot-gallery").then((m) => m.ScreenshotGallery), { ssr: false });

/** Same card geometry as StoreGallery, without images: reserves space until the rail mounts. */
function StoreRailPlaceholder({ shots }: { shots: Shot[] }) {
  return (
    <ul className="-mx-1 flex gap-4 overflow-hidden px-1 pt-1 pb-4" aria-hidden>
      {shots.slice(0, 6).map((s) => (
        <li key={s.webp} className="shrink-0 rounded-[1.4rem] border border-line bg-surface-2" style={{ width: "clamp(150px, 38vw, 220px)", aspectRatio: `${s.width} / ${s.height}` }} />
      ))}
    </ul>
  );
}

export function LazyStoreGallery(props: { shots: Shot[]; name: string }) {
  const fallback = <StoreRailPlaceholder shots={props.shots} />;
  return (
    <InView fallback={fallback}>
      <StoreGallery {...props} />
    </InView>
  );
}

export function LazyScreenshotGallery(props: { shots: Shot[]; name: string; accent: string }) {
  // Device (min(300px, 70vw) wide) at the first screenshot's proportion, plus frame.
  const s = props.shots[0];
  const fallback = <div aria-hidden style={{ height: `calc(min(300px, 70vw) / ${100 / (93.4 / (s.width / s.height) + 6.6)})` }} />;
  return (
    <InView fallback={fallback}>
      <ScreenshotGallery {...props} />
    </InView>
  );
}
