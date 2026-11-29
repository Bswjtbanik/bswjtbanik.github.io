import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Info, Plus } from "lucide-react";
import { C } from "@/components/content/claim";
import { Container } from "@/components/ui/primitives";
import { PhoneSpread } from "@/components/work/phone-spread";
import { publicProject, publicProjects, type Pub } from "@/content/public";
import { staticSlugs } from "@/lib/static-params";

const domainLabel = { travel: "Travel", remittance: "Remittance", lending: "Lending", banking: "Banking", payments: "Payments" };

export const dynamicParams = false;
export const generateStaticParams = () => staticSlugs(publicProjects());

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = publicProject((await params).slug);
  if (!p) return {};
  return { title: p.name.text, description: p.tagline?.text };
}

/** Case study: Concept C's editorial layout with Concept A's device presentation. */
export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = publicProject(slug);
  if (!p) notFound();
  const all = publicProjects();
  const i = all.findIndex((x) => x.slug === slug);
  const next = all[(i + 1) % all.length];
  const device = { slug: p.slug, domain: p.domain, accent: p.accent, name: p.name.text };

  const facts: [string, Pub | null | string][] = [
    ["Role", p.role],
    ["Period", p.period],
    ["Context", p.context],
    ["Markets", p.markets],
    ["Platform", "iOS"],
  ];

  return (
    <main id="main" style={{ ["--project" as string]: p.accent }}>
      {/* Opening spread */}
      <section className="relative overflow-hidden pt-28 sm:pt-36">
        <Container className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Link href="/work/" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
              <ArrowLeft size={14} aria-hidden /> All work
            </Link>
            <p className="mt-10 flex items-baseline gap-3">
              <span className="font-serif text-5xl leading-none italic" style={{ color: p.accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="type-eyebrow">{domainLabel[p.domain]} · case study</span>
            </p>
            <h1 className="type-display mt-5 text-[clamp(3.2rem,8vw,7.5rem)]">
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
                  <a href={p.appStore.text} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-medium hover:bg-surface-2">
                    View on the App Store <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
              </p>
            ) : null}
          </div>
          <div className="lg:col-span-6">
            <PhoneSpread project={device} />
          </div>
        </Container>
      </section>

      {/* At a glance */}
      <section aria-label="At a glance" className="mt-16 border-y border-line">
        <Container>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 sm:grid-cols-3 lg:grid-cols-6">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="type-eyebrow">{k}</dt>
                <dd className="mt-2 text-[15px]">{typeof v === "string" ? v : <C p={v} />}</dd>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3 lg:col-span-1">
              <dt className="type-eyebrow">Stack</dt>
              <dd className="mt-2 flex flex-wrap gap-1">
                {p.stack.map((s) => (
                  <span key={s} className="rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-fg-muted">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </Container>
      </section>

      {/* Story */}
      <Container className="grid gap-x-10 gap-y-16 py-20 sm:py-28 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
            <ol className="space-y-2 text-sm text-fg-muted">
              {["Overview", "Contributions", "Engineering challenges", "Outcome"].map((h, n) => (
                <li key={h}>
                  <a href={`#${h.toLowerCase().replace(/\s/g, "-")}`} className="hover:text-fg">
                    <span className="mr-2 font-mono text-[11px] text-fg-subtle">{String(n + 1).padStart(2, "0")}</span>
                    {h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="grid gap-20 lg:col-span-8">
          <section id="overview" aria-labelledby="overview-h" className="scroll-mt-28">
            <h2 id="overview-h" className="type-eyebrow">Overview</h2>
            <p className="mt-5 font-serif text-[1.65rem] leading-[1.35] sm:text-[2rem]">
              <C p={p.overview} />
            </p>
          </section>

          <section id="contributions" aria-labelledby="contrib-h" className="scroll-mt-28">
            <h2 id="contrib-h" className="type-display text-3xl sm:text-4xl">
              Contributions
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

          <section id="outcome" aria-labelledby="outcome-h" className="scroll-mt-28">
            <h2 id="outcome-h" className="type-display text-3xl sm:text-4xl">
              Outcome
            </h2>
            <p className="mt-6 text-lg text-fg-muted">
              <C p={p.outcome} />
            </p>
          </section>

          <aside className="flex gap-3 rounded-2xl border border-line bg-surface-1 p-5 text-sm text-fg-muted">
            <Info size={16} className="mt-0.5 shrink-0 text-fg-subtle" aria-hidden />
            <p>{p.disclosure} Implementation details are kept at a level that respects client confidentiality.</p>
          </aside>
        </article>
      </Container>

      {next && next.slug !== p.slug ? (
        <Link href={`/work/${next.slug}/`} className="group block border-t border-line">
          <Container className="flex items-end justify-between gap-6 py-16 sm:py-24">
            <div>
              <p className="type-eyebrow">Next case study</p>
              <p className="type-display mt-4 text-[clamp(2.5rem,7vw,6rem)] transition-colors group-hover:text-[var(--project-next)]" style={{ ["--project-next" as string]: next.accent }}>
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
