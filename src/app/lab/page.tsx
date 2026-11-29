import type { Metadata } from "next";
import { C } from "@/components/content/claim";
import { topics } from "@/components/diagrams/registry";
import { Workspace } from "@/components/lab/workspace";
import { Container } from "@/components/ui/primitives";
import { publicCopy, publicLabItems } from "@/content/public";

export const metadata: Metadata = {
  title: "Lab",
  description: "An Xcode-inspired playground of iOS architecture, Swift Concurrency, networking, testing and CI/CD patterns.",
};

export default function Lab() {
  const copy = publicCopy();
  return (
    <main id="main" className="pt-24 pb-20 sm:pt-28">
      <Container className="max-w-[1600px]">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-6 xl:pb-5">
          <div>
            <p className="type-eyebrow">Engineering Playground</p>
            <h1 className="type-display mt-3 text-[clamp(2.6rem,5vw,4.2rem)]">
              The Lab<span className="text-fg-subtle">.</span>
            </h1>
          </div>
          <div className="max-w-md pb-1 text-fg-muted">
            <p>
              <C p={copy.labIntro} />
            </p>
            <p className="mt-2 font-mono text-[11px] text-fg-subtle">
              {topics.length} topics · original examples · not employer code
            </p>
          </div>
        </header>
        <Workspace items={publicLabItems()} />
      </Container>
    </main>
  );
}
