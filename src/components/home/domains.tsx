import Link from "next/link";
import { C } from "@/components/content/claim";
import { AppIcon } from "@/components/device/app-icon";
import type { Pub, PublicProject } from "@/content/public";
import { categoryLabel, categoryOrder } from "@/lib/taxonomy";

/**
 * Domain expertise derived from verified facts only: the published projects grouped by category,
 * plus the verified platform experience. Used until a reviewed skills list is published.
 */
export function Domains({ projects, years }: { projects: PublicProject[]; years: Pub | null }) {
  const groups = categoryOrder.map((c) => ({ c, items: projects.filter((p) => p.category === c) })).filter((g) => g.items.length);
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {years ? (
        <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface-1 p-6">
          <p className="type-eyebrow">Platform</p>
          <div className="mt-10">
            <p className="type-display text-6xl">
              <C p={years} />
            </p>
            <p className="mt-2 text-fg-muted">years of professional iOS experience</p>
          </div>
        </div>
      ) : null}
      {groups.map(({ c, items }) => (
        <div key={c} className="rounded-3xl border border-line bg-surface-1 p-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="type-eyebrow">{categoryLabel[c]}</p>
            <span className="font-mono text-[11px] text-fg-subtle">{String(items.length).padStart(2, "0")}</span>
          </div>
          <ul className="mt-6 space-y-3">
            {items.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}/`} className="group flex items-start gap-3">
                  {p.assets.icon ? (
                    <AppIcon icon={p.assets.icon} size={28} />
                  ) : (
                    <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full" style={{ background: p.accent }} />
                  )}
                  <span className="min-w-0">
                    <span className="block leading-snug font-medium group-hover:underline">
                      <C p={p.name} />
                    </span>
                    {/* Client, when it differs from the product itself (e.g. the bank behind a banking app). */}
                    {p.context && p.context.text !== p.name.text ? (
                      <span className="block text-sm text-fg-subtle">
                        <C p={p.context} />
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
