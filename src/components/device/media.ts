import type { Pub } from "@/content/public";

/** An optimised image on disk (AVIF + WebP pair) with intrinsic size, safe to pass to clients. */
export type AssetImage = {
  avif: string;
  webp: string;
  width: number;
  height: number;
  /** Smaller encoded widths available alongside the full size, for srcset. */
  widths: number[];
  /** False only in preview builds: permission or review is not yet verified. */
  approved: boolean;
  /** Preview builds only: hard-excluded from production, with the reason. */
  excluded?: string;
};

export type Shot = AssetImage & { kind: "home" | "feature" | "store"; caption: Pub | null; alt: string };

/** srcset for one format: smaller variants plus the full-size file. */
export const srcSet = (img: AssetImage, format: "avif" | "webp") => {
  const stem = img[format].replace(/\.(avif|webp)$/, "");
  return [...img.widths.map((w) => `${stem}.w${w}.${format} ${w}w`), `${stem}.${format} ${img.width}w`].join(", ");
};

export const aspectOf = (img: Pick<AssetImage, "width" | "height"> | null | undefined) => (img ? img.width / img.height : undefined);
