import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { publicArticles } from "@/content/public";

export const metadata: Metadata = { title: "Writing", description: "Technical articles on iOS engineering." };

export default function WritingIndex() {
  const articles = publicArticles();
  return (
    <main id="main" className="pt-32 pb-24 sm:pt-40">
      <Container>
        <p className="type-eyebrow">Writing</p>
        <h1 className="type-display mt-4 text-[clamp(3rem,8vw,7rem)]">
          Notes <span className="font-serif font-normal tracking-[-0.02em] text-fg-subtle italic">from the codebase</span>
        </h1>
        {articles.length ? (
          <ol className="mt-16 border-t border-fg/70">
            {articles.map((a) => (
              <li key={a.slug} className="border-b border-line">
                <Link href={`/writing/${a.slug}/`} className="group grid gap-3 py-10 lg:grid-cols-12 lg:gap-8">
                  <div className="font-mono text-xs text-fg-subtle lg:col-span-2">
                    <p>{a.date.startsWith("[") ? "Unscheduled" : a.date}</p>
                    <p className="mt-1">{a.tags.join(" · ")}</p>
                  </div>
                  <div className="lg:col-span-8">
                    <h2 className="text-3xl font-semibold tracking-tight transition-colors group-hover:text-accent sm:text-4xl">{a.title}</h2>
                    <p className="mt-3 max-w-2xl font-serif text-xl text-fg-muted italic">{a.dek}</p>
                    {a.status !== "verified" ? (
                      <span title={a.note} className="mt-4 inline-block rounded-md border border-dashed border-swift/60 px-1.5 font-mono text-[11px] text-swift">
                        Draft sample — not published
                      </span>
                    ) : null}
                  </div>
                  <ArrowUpRight aria-hidden className="hidden justify-self-end text-fg-subtle transition-colors group-hover:text-fg lg:col-span-2 lg:block" />
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-12 text-lg text-fg-muted">Articles are on the way.</p>
        )}
      </Container>
    </main>
  );
}
