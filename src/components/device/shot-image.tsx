import { srcSet, type Shot } from "./media";

/**
 * A real screenshot, shown exactly as supplied: no crop, no retouching. The device frame is sized to
 * the screenshot's aspect ratio, and intrinsic width/height reserve space so nothing shifts on load.
 */
export function ShotImage({
  shot,
  eager = false,
  sizes = "(max-width: 640px) 60vw, 300px",
  className = "",
}: {
  shot: Shot;
  eager?: boolean;
  /** Rendered width hint for srcset; defaults to a phone-sized device. */
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full bg-black ${className}`}>
      <picture>
        <source srcSet={srcSet(shot, "avif")} sizes={sizes} type="image/avif" />
        <img
          src={shot.webp}
          srcSet={srcSet(shot, "webp")}
          sizes={sizes}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          draggable={false}
          className="block h-full w-full object-contain select-none"
        />
      </picture>
      {!shot.approved ? (
        <span className="absolute bottom-[4%] left-1/2 z-10 -translate-x-1/2 rounded-full border border-dashed border-swift/70 bg-black/75 px-[2.5cqi] py-[0.8cqi] font-mono text-[2.6cqi] whitespace-nowrap text-swift">
          {shot.excluded ? "Excluded · personal data" : "Preview · permission pending"}
        </span>
      ) : null}
    </div>
  );
}
