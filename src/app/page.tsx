import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileCode2, Mail } from "lucide-react";
import { tokenColor, tokenizeSwift } from "@/components/code/swift";
import { C } from "@/components/content/claim";
import { topics } from "@/components/diagrams/registry";
import { About } from "@/components/home/about";
import { Domains } from "@/components/home/domains";
import { Engineering } from "@/components/home/engineering";
import { Expertise } from "@/components/home/expertise";
import { Hero } from "@/components/home/hero";
import { Journey } from "@/components/home/journey";
import { Showcase } from "@/components/home/showcase";
import { AppGrid } from "@/components/work/app-grid";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { toDevice } from "@/lib/device";
import {
  publicArticles,
  publicCopy,
  publicEducation,
  publicExperience,
  publicExpertise,
  publicProfile,
  publicProjects,
  publicSections,
} from "@/content/public";

export default function Home() {
  const profile = publicProfile();
  const copy = publicCopy();
  const projects = publicProjects();
  const roles = publicExperience();
  const groups = publicExpertise();
  const education = publicEducation();
  const articles = publicArticles();
  const sections = publicSections();
  // Front: first project. Behind it, a contrasting product (remittance if available).
  const front = projects[0];
  const back = projects.find((p) => p.domain === "remittance" && p !== front) ?? projects[1];
  const devices = [front, back].filter(Boolean).map(toDevice);

  return (
    <main id="main">
      <Hero profile={profile} copy={copy} devices={devices} />

      <About profile={profile} roles={roles} education={education} />

      {projects.length ? (
        <section id="work" aria-labelledby="work-title" className="scroll-mt-16 pt-24 sm:pt-32">
          <Container>
            <SectionHeading id="work-title" eyebrow="Featured iOS projects" title="Selected work." muted="Travel, fintech and banking." intro={copy.workIntro} />
          </Container>
          <Showcase projects={projects} />
        </section>
      ) : null}

      {projects.length ? (
        <section id="apps" aria-labelledby="apps-title" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
          <Container>
            <SectionHeading id="apps-title" eyebrow="On the App Store" title="Every app," muted="at a glance." />
            <div className="mt-12">
              <AppGrid projects={projects} />
            </div>
          </Container>
        </section>
      ) : null}

      {groups.length ? (
        <section id="expertise" aria-labelledby="expertise-title" className="scroll-mt-16 py-24 sm:py-32">
          <Container>
            <SectionHeading id="expertise-title" eyebrow="Expertise" title="The toolkit" muted="behind the work." intro={copy.expertiseIntro} />
            <div className="mt-14">
              <Expertise groups={groups} />
            </div>
          </Container>
        </section>
      ) : projects.length ? (
        <section id="expertise" aria-labelledby="expertise-title" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
          <Container>
            <SectionHeading id="expertise-title" eyebrow="Expertise" title="Three domains," muted="one platform." />
            <div className="mt-14">
              <Domains projects={projects} years={profile.experienceYears} />
            </div>
          </Container>
        </section>
      ) : null}

      <section id="engineering" aria-labelledby="engineering-title" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
        <Container>
          <SectionHeading id="engineering-title" eyebrow="Engineering, visualised" title="Architecture" muted="you can step through." intro={copy.engineeringIntro}>
            <p className="mt-3 font-mono text-[11px] text-fg-subtle">Original illustrative examples · not employer implementations</p>
          </SectionHeading>
          <div className="mt-12">
            <Engineering />
          </div>
        </Container>
      </section>

      {roles.length ? (
        <section id="journey" aria-labelledby="journey-title" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
          <Container>
            <SectionHeading id="journey-title" eyebrow="Journey" title="The road" muted="so far." intro={copy.journeyIntro} />
            <Journey roles={roles} education={education} />
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="lab-title" className="border-t border-line py-24 sm:py-32">
        <Container className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="type-eyebrow">Engineering Playground</p>
            <h2 id="lab-title" className="type-display mt-4 text-[clamp(2.5rem,5.6vw,5rem)]">
              The Lab. <span className="text-fg-subtle">Source included.</span>
            </h2>
            {copy.labIntro ? (
              <p className="mt-5 max-w-md text-lg text-fg-muted">
                <C p={copy.labIntro} />
              </p>
            ) : null}
            <Link href="/lab/" className="group mt-8 inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3.5 font-medium text-bg">
              Open the Lab <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <LabPreview />
        </Container>
      </section>

      {articles.length ? (
        <section aria-labelledby="writing-title" className="border-t border-line py-24 sm:py-32">
          <Container>
            <SectionHeading id="writing-title" eyebrow="Writing" title="Notes from" muted="the codebase." />
            <ul className="mt-12 border-t border-line">
              {articles.slice(0, 3).map((a) => (
                <li key={a.slug} className="border-b border-line">
                  <Link href={`/writing/${a.slug}/`} className="group grid gap-2 py-8 sm:grid-cols-12 sm:gap-6">
                    <span className="font-mono text-xs text-fg-subtle sm:col-span-2">{a.tags[0]}</span>
                    <span className="sm:col-span-8">
                      <span className="block text-2xl font-semibold tracking-tight transition-colors group-hover:text-accent sm:text-3xl">
                        {a.title}
                      </span>
                      <span className="mt-2 block font-serif text-lg text-fg-muted italic">{a.dek}</span>
                      {a.status !== "verified" ? (
                        <span className="mt-3 inline-block rounded-md border border-dashed border-swift/60 px-1.5 font-mono text-[11px] text-swift" title={a.note}>
                          Draft sample — not published
                        </span>
                      ) : null}
                    </span>
                    <ArrowUpRight className="hidden justify-self-end text-fg-subtle sm:col-span-2 sm:block" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {sections.contact ? (
      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-16 border-t border-line py-28 sm:py-40">
        <Container>
          <p className="type-eyebrow">Contact</p>
          <h2 id="contact-title" className="type-display mt-4 text-[clamp(3rem,9vw,8rem)]">
            Let&apos;s build <span className="text-fg-subtle">what&apos;s next.</span>
          </h2>
          <div className="mt-8 max-w-xl space-y-2 text-lg text-fg-muted">
            <p>
              <C p={copy.contactLine} />
            </p>
            <p>
              <C p={profile.availability} />
            </p>
          </div>
          <ul className="mt-10 flex flex-wrap gap-3">
            {profile.email ? (
              <li>
                <a
                  href={`mailto:${profile.email.text}`}
                  className="inline-flex items-center gap-2 rounded-full bg-accent-fill px-6 py-3.5 font-medium text-accent-fg transition-[filter] hover:brightness-110"
                >
                  <Mail size={16} aria-hidden />
                  <C p={profile.email} />
                </a>
              </li>
            ) : null}
            {profile.linkedin ? (
              <li>
                <a href={profile.linkedin.text} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 hover:bg-surface-2">
                  LinkedIn <ArrowUpRight size={16} aria-hidden />
                </a>
              </li>
            ) : null}
            {profile.github ? (
              <li>
                <a href={profile.github.text} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 hover:bg-surface-2">
                  GitHub <ArrowUpRight size={16} aria-hidden />
                </a>
              </li>
            ) : null}
          </ul>
        </Container>
      </section>
      ) : null}
    </main>
  );
}

function LabPreview() {
  const t = topics.find((x) => x.id === "token-refresh")!;
  return (
    <Link
      href="/lab/"
      className="group block overflow-hidden rounded-2xl border border-line-strong bg-surface-1 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.7)] transition-transform duration-500 hover:-translate-y-1 lg:col-span-7"
    >
      <span className="sr-only">Open the Lab</span>
      <div className="flex h-10 items-center gap-1.5 border-b border-line bg-surface-2 px-4" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded-md border border-line bg-bg px-3 py-0.5 font-mono text-[11px] text-fg-muted">Lab · {t.file}</span>
      </div>
      <div className="grid grid-cols-[auto_1fr]" aria-hidden>
        <ul className="hidden w-52 border-r border-line p-2 font-mono text-[11.5px] text-fg-muted sm:block">
          {topics.map((x) => (
            <li key={x.id} className={`flex items-center gap-2 rounded-md px-2 py-1 ${x.id === t.id ? "bg-accent-fill text-accent-fg" : ""}`}>
              <FileCode2 size={11} className={x.id === t.id ? "" : "text-swift"} /> <span className="truncate">{x.file}</span>
            </li>
          ))}
        </ul>
        <pre className="overflow-hidden bg-[var(--code-bg)] p-4 font-mono text-[11.5px] leading-[1.7] sm:p-5">
          {tokenizeSwift(t.code).map((tok, i) => (
            <span key={i} style={{ color: tokenColor[tok.kind] }}>
              {tok.text}
            </span>
          ))}
        </pre>
      </div>
    </Link>
  );
}
