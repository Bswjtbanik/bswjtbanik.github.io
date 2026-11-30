import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { loadArticle } from "@/content/articles";
import { publicArticles, publicProfile } from "@/content/public";
import { staticSlugs } from "@/lib/static-params";
import { C } from "@/components/content/claim";

export const dynamicParams = false;
export const generateStaticParams = () => staticSlugs(publicArticles());

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = publicArticles().find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.dek } : {};
}

/** Article layout — Concept C's editorial typography inside the shared design system. */
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = publicArticles().find((x) => x.slug === slug);
  if (!a) notFound();
  const { default: Body } = await loadArticle(slug);
  const author = publicProfile().name;

  return (
    <main id="main" className="pt-28 pb-24 sm:pt-36">
      <Container>
        <Link href="/writing/" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft size={14} aria-hidden /> Writing
        </Link>
        <header className="mx-auto mt-12 max-w-4xl text-center">
          <p className="type-eyebrow">{a.tags.join(" · ")}</p>
          <h1 className="type-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[1.02]">{a.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-[1.45rem] leading-snug text-fg-muted italic sm:text-[1.7rem]">{a.dek}</p>
          <p className="mt-8 font-mono text-xs text-fg-subtle">
            {author ? <C p={author} /> : null}
            {author ? " · " : null}
            {a.date.startsWith("[") ? "Unscheduled" : a.date}
          </p>
          {a.status !== "verified" ? (
            <p className="mx-auto mt-6 max-w-xl rounded-xl border border-dashed border-swift/60 px-4 py-3 text-left font-mono text-[12px] text-swift">
              Draft sample — not published. {a.note}
            </p>
          ) : null}
        </header>
        <article className="mx-auto mt-16 max-w-[68ch] text-[1.125rem] leading-[1.8] text-fg-muted sm:mt-20 [&>p:first-of-type]:text-[1.3rem] [&>p:first-of-type]:leading-[1.65] [&>p:first-of-type]:text-fg">
          <Body />
        </article>
        <footer className="mx-auto mt-24 max-w-[68ch] border-t border-line pt-10">
          <Link href="/lab/" className="group flex items-center justify-between gap-4">
            <span>
              <span className="type-eyebrow">Keep exploring</span>
              <span className="mt-2 block text-2xl font-semibold tracking-tight">See the patterns running in the Lab</span>
            </span>
            <ArrowRight aria-hidden className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-1" />
          </Link>
        </footer>
      </Container>
    </main>
  );
}
