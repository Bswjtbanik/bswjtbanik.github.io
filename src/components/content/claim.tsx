import type { Pub } from "@/content/public";

/**
 * Renders a public claim. In production only verified claims ever arrive here, so this is plain
 * text. In preview builds, unverified claims get a dotted underline + tooltip and missing ones a
 * dashed placeholder chip.
 */
export function C({ p, className = "" }: { p: Pub | null | undefined; className?: string }) {
  if (!p) return null;
  if (p.status === "verified") return <span className={className}>{p.text}</span>;
  if (p.status === "missing")
    return (
      <span
        title={p.note ?? "Missing content — development placeholder"}
        className={`rounded-md border border-dashed border-swift/60 bg-bg px-1.5 font-mono text-[0.8em] text-swift ${className}`}
      >
        {p.text}
      </span>
    );
  return (
    <span
      title={`Unverified: ${p.note ?? "awaiting confirmation"}`}
      className={`underline decoration-swift/50 decoration-dotted decoration-1 underline-offset-[0.2em] ${className}`}
    >
      {p.text}
    </span>
  );
}

export function PreviewBanner() {
  return (
    <div className="pointer-events-none fixed bottom-4 left-3 z-50 rounded-full border border-swift/40 bg-bg/85 px-3 py-1 font-mono text-[11px] text-swift backdrop-blur sm:left-1/2 sm:-translate-x-1/2">
      Preview<span className="hidden sm:inline"> · dotted = unverified · dashed = missing</span>
    </div>
  );
}
