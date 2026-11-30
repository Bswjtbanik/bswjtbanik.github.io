import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Info, Plus } from "lucide-react";
import { C } from "@/components/content/claim";
import { Container } from "@/components/ui/primitives";
import { FlowDiagram } from "@/components/diagrams/flow-diagram";
import { referenceArchitectures } from "@/components/diagrams/reference-architectures";
import { AppIcon } from "@/components/device/app-icon";
import { srcSet } from "@/components/device/media";
import { LazyScreenshotGallery, LazyStoreGallery } from "@/components/device/lazy-galleries";
import { PhoneSpread } from "@/components/work/phone-spread";
import { ProjectBackdrop } from "@/components/work/project-backdrop";
import { publicProject, publicProjects, type Pub } from "@/content/public";
import { toDevice } from "@/lib/device";
import { staticSlugs } from "@/lib/static-params";
import { categoryLabel, domainLabel } from "@/lib/taxonomy";
import { isLongWord } from "@/lib/text";


export const dynamicParams = false;
export const generateStaticParams = () => staticSlugs(publicProjects());

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = publicProject((await params).slug);
  if (!p) return {};
  // Tagline when approved; otherwise the published listing summary; otherwise a factual one-liner.
  const description = p.tagline?.text ?? p.product.summary?.text ?? `${p.name.text} — ${categoryLabel[p.category]} iOS project case study.`;
  return { title: p.name.text, description };
}

/** Case study: Concept C's editorial layout with Concept A's device presentation. */
export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = publicProject(slug);
  if (!p) notFound();
  const all = publicProjects();
  const i = all.findIndex((x) => x.slug === slug);
  const next = all[(i + 1) % all.length];
  const device = toDevice(p);
  const shots = p.assets.shots;
  const real = shots.length > 0;
  const storeShots = p.assets.storeShots;
  // The hero device's first screenshot is the likely LCP element: start fetching it from <head>.
  if (real) {
    const sizes = "(max-width: 640px) 60vw, 300px";
    preload(shots[0].avif, { as: "image", type: "image/avif", imageSrcSet: srcSet(shots[0], "avif"), imageSizes: sizes, fetchPriority: "high" });
  }

  const facts: [string, Pub | null | string][] = [
    ["Category", categoryLabel[p.category]],
    ["Industry", p.product.industry],
    ["Client", p.context],
    ["Employer", p.employerName],
    ["Platform", p.product.platforms ?? "iOS"],
    ["App Store name", p.product.appStoreName && p.product.appStoreName.text !== p.name.text ? p.product.appStoreName : null],
    ["Publisher", p.product.publisher],
    ["Markets", p.markets],
    ["Role", p.role],
    ["Period", p.period],
  ];
  const visibleFacts = facts.filter(([, v]) => v !== null);
  const reference = referenceArchitectures[p.domain];

  const sections = [
    { id: "screens", label: "Screens", show: real },
    { id: "app-store", label: "On the App Store", show: storeShots.length > 0 },
    { id: "product", label: "The product", show: Boolean(p.product.summary || p.product.features.length || p.overview) },
    { id: "contributions", label: "My contributions", show: p.contributions.length > 0 },
    { id: "technology", label: "Technology", show: p.stack.length > 0 },
    { id: "engineering-challenges", label: "Engineering challenges", show: p.challenges.length > 0 },
    { id: "architecture", label: "Architecture", show: true },
    { id: "outcome", label: "Outcome", show: Boolean(p.outcome) },
  ].filter((x) => x.show);

  return (
    <main id="main" style={{ ["--project" as string]: p.accent }}>
      {/* Opening spread */}
      <section className="relative isolate overflow-hidden pt-28 sm:pt-36">
        <ProjectBackdrop domain={p.domain} accent={p.accent} className="-z-10 opacity-70" />
        <Container className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Link href="/work/" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
              <ArrowLeft size={14} aria-hidden /> All work
            </Link>
            <p className="mt-10 flex items-baseline gap-3">
              <span className="project-ink font-serif text-5xl leading-none italic" style={{ ["--ink" as string]: p.accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="type-eyebrow">
                {categoryLabel[p.category]} · {domainLabel[p.domain]}
              </span>
            </p>
            {p.assets.icon ? <AppIcon icon={p.assets.icon} size={88} className="mt-8" /> : null}
            <h1
              className={`type-display ${isLongWord(p.name.text) ? "text-[clamp(2.6rem,5.6vw,5.4rem)]" : "text-[clamp(3.2rem,8vw,7.5rem)]"} ${p.assets.icon ? "mt-4" : "mt-5"}`}
            >
              <C p={p.name} />
            </h1>
            {p.tagline ? (
              <p className="mt-6 max-w-xl font-serif text-[1.7rem] leading-[1.25] text-fg-muted italic sm:text-[2rem]">
                <C p={p.tagline} />
              </p>
            ) : null}
            {p.appStore ? (
              <p className="mt-8">
                {p.appStore.status === "missing" ? (
                  <C p={p.appStore} />
                ) : (
                  <a
                    href={p.appStore.text}
                    rel="noopener"
                    title={p.appStore.status === "unverified" ? `Unverified: ${p.appStore.note ?? "awaiting confirmation"}` : undefined}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 font-medium hover:bg-surface-2 ${p.appStore.status === "unverified" ? "border-dashed border-swift/60" : "border-line-strong"}`}
                  >
                    View on the App Store <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
              </p>
            ) : null}
          </div>
          <div className="lg:col-span-6">
            <PhoneSpread project={device} />
            <p className="mt-2 text-center font-mono text-[11px] text-fg-subtle">
              {real ? "App screenshots" : "Illustrative wireframes"} · swipe the centre device
            </p>
          </div>
        </Container>
      </section>

      {/* At a glance */}
      <section aria-label="At a glance" className="mt-16 border-y border-line">
        <Container>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 sm:grid-cols-4">
            {visibleFacts.map(([k, v]) => (
              <div key={k}>
                <dt className="type-eyebrow">{k}</dt>
                <dd className="mt-2 text-[15px]">{typeof v === "string" ? v : <C p={v} />}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Story */}
      <Container className="grid gap-x-10 gap-y-16 py-20 sm:py-28 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
            <ol className="space-y-2 text-sm text-fg-muted">
              {sections.map((h, n) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="hover:text-fg">
                    <span className="mr-2 font-mono text-[11px] text-fg-subtle">{String(n + 1).padStart(2, "0")}</span>
                    {h.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="grid min-w-0 gap-20 lg:col-span-9 xl:col-span-8">
          {real ? (
            <section id="screens" aria-labelledby="screens-h" className="scroll-mt-28">
              <h2 id="screens-h" className="type-display text-3xl sm:text-4xl">
                Screens
              </h2>
              <div className="mt-10 rounded-[2rem] border border-line p-6 sm:p-10" style={{ background: `color-mix(in srgb, ${p.accent} 6%, var(--surface-1))` }}>
                <LazyScreenshotGallery shots={shots} name={p.name.text} accent={p.accent} />
              </div>
              {p.assets.source ? (
                <p className="mt-4 font-mono text-[11px] text-fg-subtle">
                  Source: <C p={p.assets.source} />
                </p>
              ) : null}
            </section>
          ) : null}

          {storeShots.length ? (
            <section id="app-store" aria-labelledby="app-store-h" className="min-w-0 scroll-mt-28">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="app-store-h" className="type-display flex items-center gap-3 text-3xl sm:text-4xl">
                  <AppIcon icon={p.assets.icon} size="1.1em" />
                  On the App Store
                </h2>
                {p.appStore && p.appStore.status !== "missing" ? (
                  <a href={p.appStore.text} rel="noopener" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
                    View listing <ArrowUpRight size={14} aria-hidden />
                  </a>
                ) : null}
              </div>
              <div className="mt-8 min-w-0">
                <LazyStoreGallery shots={storeShots} name={p.name.text} />
              </div>
              <p className="mt-3 font-mono text-[11px] text-fg-subtle">
                {p.product.publisher ? (
                  <>
                    Published by <C p={p.product.publisher} /> · shown unmodified, as listed on the App Store
                  </>
                ) : (
                  "Shown unmodified, as listed on the App Store"
                )}
              </p>
            </section>
          ) : null}

          {sections.some((x) => x.id === "product") ? (
            <section id="product" aria-labelledby="product-h" className="scroll-mt-28">
              <h2 id="product-h" className="type-eyebrow">The product</h2>
              {p.product.summary ? (
                <p className="mt-5 font-serif text-[1.65rem] leading-[1.35] sm:text-[2rem]">
                  <C p={p.product.summary} />
                </p>
              ) : null}
              {p.product.features.length ? (
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {p.product.features.map((f) => (
                    <li key={f.text} className="flex gap-3 rounded-2xl border border-line bg-surface-1 p-4 text-[15px] text-fg-muted">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: p.accent }} aria-hidden />
                      <C p={f} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {p.product.summary || p.product.features.length ? (
                <p className="mt-4 font-mono text-[11px] text-fg-subtle">
                  Summarised from the public App Store listing. It describes the app, not my scope.
                </p>
              ) : null}
              {p.overview ? (
                <div className="mt-10 border-l-2 pl-5" style={{ borderColor: p.accent }}>
                  <p className="type-eyebrow">My scope</p>
                  <p className="mt-3 text-lg">
                    <C p={p.overview} />
                  </p>
                </div>
              ) : null}
            </section>
          ) : null}

          {p.contributions.length ? (
            <section id="contributions" aria-labelledby="contrib-h" className="scroll-mt-28">
              <h2 id="contrib-h" className="type-display text-3xl sm:text-4xl">
                My contributions
              </h2>
              <ol className="mt-8 border-t border-line">
                {p.contributions.map((c, n) => (
                  <li key={c.text} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-5 text-lg">
                    <span className="font-mono text-xs leading-7 text-fg-subtle">{String(n + 1).padStart(2, "0")}</span>
                    <C p={c} />
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {p.stack.length ? (
            <section id="technology" aria-labelledby="tech-h" className="scroll-mt-28">
              <h2 id="tech-h" className="type-display text-3xl sm:text-4xl">
                Technology
              </h2>
              <ul className="mt-8 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <li key={s.text} className="rounded-full border border-line bg-surface-1 px-3.5 py-1.5 font-mono text-[13px]">
                    <C p={s} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {p.challenges.length ? (
            <section id="engineering-challenges" aria-labelledby="challenges-h" className="scroll-mt-28">
              <h2 id="challenges-h" className="type-display text-3xl sm:text-4xl">
                Engineering challenges
              </h2>
              <div className="mt-8 grid gap-3">
                {p.challenges.map((c) => (
                  <details key={c.title.text} className="group rounded-2xl border border-line bg-surface-1 open:border-line-strong">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                      <C p={c.title} />
                      <Plus size={18} aria-hidden className="shrink-0 transition-transform group-open:rotate-45" style={{ color: p.accent }} />
                    </summary>
                    <div className="px-5 pb-5 text-fg-muted">
                      <C p={c.detail} />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          <section id="architecture" aria-labelledby="arch-h" className="scroll-mt-28">
            <h2 id="arch-h" className="type-display text-3xl sm:text-4xl">
              Architecture
            </h2>
            {p.architecture ? (
              <p className="mt-6 text-lg text-fg-muted">
                <C p={p.architecture} />
              </p>
            ) : null}
            <div className="mt-8">
              <FlowDiagram spec={reference.spec} accent={p.accent} stacked label={reference.title} />
            </div>
            <p className="mt-4 flex gap-2 font-mono text-[11px] text-fg-subtle">
              <Info size={13} className="mt-px shrink-0" aria-hidden />
              {reference.title}: a generic, original pattern for this kind of product — not the production design of {p.name.text}.
            </p>
          </section>

          {p.outcome ? (
            <section id="outcome" aria-labelledby="outcome-h" className="scroll-mt-28">
              <h2 id="outcome-h" className="type-display text-3xl sm:text-4xl">
                Outcome
              </h2>
              <p className="mt-6 text-lg text-fg-muted">
                <C p={p.outcome} />
              </p>
            </section>
          ) : null}

          <aside className="flex gap-3 rounded-2xl border border-line bg-surface-1 p-5 text-sm text-fg-muted">
            <Info size={16} className="mt-0.5 shrink-0 text-fg-subtle" aria-hidden />
            <div className="space-y-2">
              <p>
                {!real
                  ? p.disclosure
                  : shots.every((s) => s.approved)
                    ? "Screenshots are published with permission and were checked for customer and confidential data."
                    : "Preview: screenshots marked “permission pending” are excluded from the published site."}{" "}
                Implementation details are kept at a level that respects client confidentiality.
              </p>
              {p.permissions.branding || p.permissions.screenshots ? (
                <p className="flex flex-wrap gap-x-4 gap-y-1">
                  {p.permissions.branding ? (
                    <span>
                      Branding: <C p={p.permissions.branding} />
                    </span>
                  ) : null}
                  {p.permissions.screenshots ? (
                    <span>
                      Screenshots: <C p={p.permissions.screenshots} />
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>
          </aside>
        </article>
      </Container>

      {next && next.slug !== p.slug ? (
        <Link href={`/work/${next.slug}/`} className="group block border-t border-line">
          <Container className="flex items-end justify-between gap-6 py-16 sm:py-24">
            <div>
              <p className="type-eyebrow">Next case study</p>
              <p
                className={`type-display mt-4 flex min-w-0 items-center gap-[0.25em] ${isLongWord(next.name.text) ? "text-[clamp(1.5rem,5vw,4.6rem)]" : "text-[clamp(2.5rem,7vw,6rem)]"}`}
              >
                <AppIcon icon={next.assets.icon} size="0.8em" />
                {next.name.text}
              </p>
            </div>
            <ArrowRight size={40} aria-hidden className="mb-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-2" />
          </Container>
        </Link>
      ) : null}
    </main>
  );
}
