import { srcSet, type AssetImage } from "./media";

/**
 * Official app icon in Apple's rounded-square presentation. The artwork itself is untouched — only
 * masked by the corner radius iOS applies. Renders nothing when no authorised icon exists (no
 * generated stand-ins). Decorative: the product name always sits next to it.
 */
export function AppIcon({ icon, size = 40, className = "" }: { icon: AssetImage | null | undefined; size?: number | string; className?: string }) {
  if (!icon) return null;
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-[22.37%] align-middle shadow-[0_1px_2px_rgb(0_0_0/0.18),0_6px_18px_-6px_rgb(0_0_0/0.35)] ${className}`}
      style={{ width: size, height: size }}
      title={icon.approved ? undefined : "Preview only — permission or review pending"}
    >
      <picture>
        <source srcSet={srcSet(icon, "avif")} sizes="96px" type="image/avif" />
        <img src={icon.webp} srcSet={srcSet(icon, "webp")} sizes="96px" alt="" width={icon.width} height={icon.height} loading="lazy" decoding="async" draggable={false} className="block size-full object-cover" />
      </picture>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/10 ring-inset dark:ring-white/15" />
      {!icon.approved ? (
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] outline-2 -outline-offset-2 outline-swift/80 outline-dashed" />
      ) : null}
    </span>
  );
}
