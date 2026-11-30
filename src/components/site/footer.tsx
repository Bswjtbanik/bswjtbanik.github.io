import Link from "next/link";
import { C } from "@/components/content/claim";
import { Container } from "@/components/ui/primitives";
import { publicProfile, publicProjects, type PublicSections } from "@/content/public";

export function Footer({ sections }: { sections: PublicSections }) {
  const p = publicProfile();
  const anyShots = publicProjects().some((x) => x.assets.shots.length > 0);
  return (
    <footer className="border-t border-line">
      <Container className="grid gap-10 py-14 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-semibold tracking-tight">
            <C p={p.name} />
          </p>
          <p className="mt-1 text-fg-muted">
            <C p={p.title} />
          </p>
          <p className="mt-6 max-w-md text-xs leading-relaxed text-fg-subtle">
            {anyShots
              ? "App screenshots are shown with permission; all other app screens are illustrative wireframes."
              : "App screens on this site are illustrative wireframes, not production apps."}{" "}
            Engineering examples are original and are not taken from any employer or client codebase. Product and
            company names belong to their owners; their use implies no endorsement.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-2 text-fg-muted">
            {sections.work ? <li><Link className="hover:text-fg" href="/#work">Work</Link></li> : null}
            {sections.journey ? <li><Link className="hover:text-fg" href="/#journey">Journey</Link></li> : null}
            <li><Link className="hover:text-fg" href="/lab/">Lab</Link></li>
            {sections.writing ? <li><Link className="hover:text-fg" href="/writing/">Writing</Link></li> : null}
            {sections.contact ? <li><Link className="hover:text-fg" href="/#contact">Contact</Link></li> : null}
          </ul>
        </nav>
        {p.email || p.github || p.linkedin ? (
        <ul className="grid content-start gap-2 text-fg-muted">
          {p.email ? <li><a className="hover:text-fg" href={`mailto:${p.email.text}`}>{p.email.text}</a></li> : null}
          {p.github ? <li><a className="hover:text-fg" href={p.github.text}>GitHub</a></li> : null}
          {p.linkedin ? <li><a className="hover:text-fg" href={p.linkedin.text}>LinkedIn</a></li> : null}
        </ul>
        ) : null}
      </Container>
    </footer>
  );
}
