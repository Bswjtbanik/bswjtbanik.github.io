import type { Claim as ClaimT } from "@/content/schema";
import { isPublishable } from "@/content/visibility";

/**
 * Renders a claim's value. Unverified claims get a dotted underline and a tooltip in preview
 * builds; missing claims render as a dashed placeholder chip. Neither renders in production.
 */
export function Claim({
  c,
  className = "",
}: {
  c: ClaimT<string>;
  className?: string;
}) {
  if (!isPublishable(c)) return null;
  if (c.status === "verified")
    return <span className={className}>{c.value}</span>;
  if (c.status === "missing") {
    return (
      <span
        title={c.note ?? "Missing content — development placeholder"}
        className={`rounded-md border border-dashed border-swift/60 bg-bg px-1.5 font-mono text-[0.85em] text-swift ${className}`}
      >
        {c.value}
      </span>
    );
  }
  return (
    <span
      title={`Unverified: ${c.note ?? "awaiting confirmation"}`}
      className={`underline decoration-swift/50 decoration-dotted decoration-1 underline-offset-4 ${className}`}
    >
      {c.value}
    </span>
  );
}

export function PreviewBanner() {
  return (
    <div className="pointer-events-none fixed bottom-4 left-3 z-50 sm:left-1/2 sm:-translate-x-1/2 rounded-full border border-swift/40 bg-bg/80 px-3 py-1 font-mono text-[11px] text-swift backdrop-blur">
      Preview
      <span className="hidden sm:inline">
        {" "}
        · dotted = unverified · dashed = missing
      </span>
    </div>
  );
}
