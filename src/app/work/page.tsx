import type { Metadata } from "next";
import { C } from "@/components/content/claim";
import { Container } from "@/components/ui/primitives";
import { AppGrid } from "@/components/work/app-grid";
import { IndexList } from "@/components/work/index-list";
import { publicCopy, publicProjects } from "@/content/public";

export const metadata: Metadata = { title: "Work", description: "Featured iOS projects and case studies." };

export default function WorkIndex() {
  const projects = publicProjects();
  const copy = publicCopy();
  return (
    <main id="main" className="pt-32 pb-24 sm:pt-40">
      <Container>
        <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-eyebrow">Case studies</p>
            <h1 className="type-display mt-4 text-[clamp(3rem,8vw,7rem)]">
              Index <span className="font-serif font-normal tracking-[-0.02em] text-fg-subtle italic">of work</span>
            </h1>
          </div>
          <div className="text-fg-muted lg:col-span-4 lg:col-start-9">
            <p className="text-lg">
              <C p={copy.workIntro} />
            </p>
            <p className="mt-3 font-mono text-[11px] text-fg-subtle">
              {projects.some((p) => p.assets.shots.length)
                ? "Real screenshots appear where authorised; other screens are illustrative wireframes."
                : "All device screens are illustrative wireframes."}
            </p>
          </div>
        </header>
        {projects.length ? (
          <>
            <section aria-labelledby="apps-h" className="mt-16">
              <h2 id="apps-h" className="sr-only">
                Apps
              </h2>
              <AppGrid projects={projects} />
            </section>
            <section aria-labelledby="index-h" className="mt-24">
              <h2 id="index-h" className="type-eyebrow mb-6">
                Index
              </h2>
              <IndexList projects={projects} filterable={false} />
            </section>
          </>
        ) : (
          <p className="mt-16 text-fg-muted">Case studies are being prepared.</p>
        )}
      </Container>
    </main>
  );
}
