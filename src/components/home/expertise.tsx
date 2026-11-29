import { Fingerprint, KeyRound, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { C } from "@/components/content/claim";
import { tokenColor, tokenizeSwift } from "@/components/code/swift";
import type { PublicExpertiseGroup } from "@/content/public";

/** Bento grid. Layout and a small original visual per group; all text comes from the content layer. */
const layout: Record<string, { span: string; visual: ReactNode }> = {
  swift: { span: "lg:col-span-4", visual: <SwiftVisual /> },
  architecture: { span: "lg:col-span-2", visual: <ArchitectureVisual /> },
  security: { span: "lg:col-span-2 lg:row-span-2", visual: <SecurityVisual /> },
  payments: { span: "lg:col-span-4", visual: <PaymentsVisual /> },
  integrations: { span: "lg:col-span-2", visual: null },
  delivery: { span: "lg:col-span-2", visual: <DeliveryVisual /> },
};

export function Expertise({ groups }: { groups: PublicExpertiseGroup[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
      {groups.map((g) => {
        const l = layout[g.id] ?? { span: "lg:col-span-2", visual: null };
        return (
          <article
            key={g.id}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface-1 p-6 transition-colors hover:border-line-strong sm:p-7 ${l.span}`}
          >
            {l.visual ? <div className="mb-6 flex-1">{l.visual}</div> : null}
            <h3 className="text-xl font-semibold tracking-tight">{g.title}</h3>
            {g.summary ? (
              <p className="mt-1.5 text-[15px] text-fg-muted">
                <C p={g.summary} />
              </p>
            ) : null}
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {g.items.map((i) => (
                <li key={i.text} className="rounded-full border border-line bg-bg px-3 py-1 text-[13px]">
                  <C p={i} />
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}

function SwiftVisual() {
  const code = `struct Checkout: View {\n    @State private var model: CheckoutModel\n    var body: some View {\n        PaymentSheet(model.summary)\n            .task { await model.load() }\n    }\n}`;
  return (
    <pre aria-hidden className="h-full min-h-40 overflow-hidden rounded-2xl border border-line bg-[var(--code-bg)] p-4 font-mono text-[12px] leading-[1.7]">
      {tokenizeSwift(code).map((t, i) => (
        <span key={i} style={{ color: tokenColor[t.kind] }}>
          {t.text}
        </span>
      ))}
    </pre>
  );
}

function SecurityVisual() {
  return (
    <div aria-hidden className="relative grid h-full min-h-56 place-items-center">
      {[100, 74, 48].map((s, i) => (
        <span
          key={s}
          className="absolute rounded-full border"
          style={{
            width: `${s}%`,
            aspectRatio: "1",
            maxWidth: 260 * (s / 100),
            borderColor: i === 2 ? "var(--accent)" : "var(--line-strong)",
            background: i === 2 ? "color-mix(in srgb, var(--accent) 10%, transparent)" : "transparent",
          }}
        />
      ))}
      <Fingerprint className="relative text-accent" size={44} strokeWidth={1.4} />
      <KeyRound className="absolute top-[12%] right-[16%] text-fg-subtle" size={18} />
      <ShieldCheck className="absolute bottom-[14%] left-[14%] text-fg-subtle" size={18} />
    </div>
  );
}

function ArchitectureVisual() {
  return (
    <div aria-hidden className="flex h-full min-h-28 items-center justify-between gap-2">
      {["View", "ViewModel", "Service"].map((n, i) => (
        <div key={n} className="flex flex-1 items-center gap-2">
          <span className={`flex-1 rounded-xl border px-2 py-3 text-center font-mono text-[11px] ${i === 1 ? "border-accent text-fg" : "border-line-strong text-fg-muted"}`}>
            {n}
          </span>
          {i < 2 ? <span className="h-px w-3 bg-line-strong" /> : null}
        </div>
      ))}
    </div>
  );
}

function PaymentsVisual() {
  const cells = Array.from({ length: 49 }, (_, i) => (i * 37 + (i % 5) * 11) % 3 === 0 || [0, 1, 7, 8, 5, 6, 12, 13, 35, 36, 42, 43].includes(i));
  return (
    <div aria-hidden className="flex h-full min-h-28 items-center gap-5">
      <div className="grid size-24 shrink-0 grid-cols-7 gap-[3px] rounded-xl border border-line-strong bg-bg p-2">
        {cells.map((on, i) => (
          <span key={i} className="rounded-[2px]" style={{ background: on ? "var(--fg)" : "transparent" }} />
        ))}
      </div>
      <div className="grid flex-1 gap-2">
        {["Transfer", "QR pay", "Top-up"].map((t, i) => (
          <span key={t} className="flex items-center justify-between rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-[11px] text-fg-muted">
            {t}
            <span className="size-1.5 rounded-full" style={{ background: i === 0 ? "var(--success)" : "var(--line-strong)" }} />
          </span>
        ))}
      </div>
    </div>
  );
}

function DeliveryVisual() {
  const stages = ["Commit", "Checks", "Archive", "TestFlight", "App Store"];
  return (
    <ol aria-hidden className="flex h-full min-h-20 items-center">
      {stages.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <span className="flex flex-col items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-full border text-[10px]"
              style={{ borderColor: i === stages.length - 1 ? "var(--accent)" : "var(--line-strong)", color: i === stages.length - 1 ? "var(--accent)" : "var(--fg-subtle)" }}
            >
              {i + 1}
            </span>
            <span className="hidden font-mono text-[10px] text-fg-subtle sm:block">{s}</span>
          </span>
          {i < stages.length - 1 ? <span className="mx-1 mb-5 h-px flex-1 bg-line-strong sm:mb-6" /> : null}
        </li>
      ))}
    </ol>
  );
}
