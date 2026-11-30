import { C } from "@/components/content/claim";
import { Container } from "@/components/ui/primitives";
import type { Pub, PublicProfile, PublicRole } from "@/content/public";

/**
 * About: assembled only from verified facts (profile, employment, education) — no drafted prose.
 * Rows without a verified value are omitted, so the section never shows placeholders.
 */
export function About({
  profile,
  roles,
  education,
}: {
  profile: PublicProfile;
  roles: PublicRole[];
  education: { institution: Pub; degree: Pub | null } | null;
}) {
  const [current, previous] = roles;
  const years = (r?: PublicRole) => (r?.start && r?.end ? `${r.start.text} – ${r.end.text}` : null);
  const rows: [string, React.ReactNode][] = [];
  if (profile.title) rows.push(["Role", <C key="t" p={profile.title} />]);
  if (current?.company) rows.push(["Now", <span key="n"><C p={current.company} />{years(current) ? <span className="text-fg-subtle"> · {years(current)}</span> : null}</span>]);
  if (previous?.company) rows.push(["Before", <span key="b">{previous.title ? <><C p={previous.title} /> at </> : null}<C p={previous.company} />{years(previous) ? <span className="text-fg-subtle"> · {years(previous)}</span> : null}</span>]);
  if (profile.experienceYears) rows.push(["Experience", <span key="e"><C p={profile.experienceYears} /> years</span>]);
  if (profile.location) rows.push(["Based in", <C key="l" p={profile.location} />]);
  if (education) rows.push(["Education", <span key="ed">{education.degree ? <><C p={education.degree} />, </> : null}<C p={education.institution} /></span>]);
  if (profile.availability) rows.push(["Availability", <C key="a" p={profile.availability} />]);
  if (!rows.length) return null;

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="type-eyebrow">About</p>
          <h2 id="about-title" className="type-display mt-4 text-[clamp(2.5rem,5.6vw,4.6rem)]">
            {profile.name ? <C p={profile.name} /> : "About"}
          </h2>
        </div>
        <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2 lg:col-span-8">
          {rows.map(([k, v]) => (
            <div key={k} className="border-b border-line py-5">
              <dt className="type-eyebrow">{k}</dt>
              <dd className="mt-2 text-lg">{v}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
