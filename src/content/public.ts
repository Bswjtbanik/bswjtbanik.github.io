import "server-only";
import { articles } from "./articles";
import { copy } from "./copy";
import { experience } from "./experience";
import { expertise } from "./expertise";
import { labItems } from "./lab";
import { education, profile } from "./profile";
import { projects } from "./projects";
import type { Claim, ClaimStatus, Project } from "./schema";
import { isContentPreview, isPublishable } from "./visibility";

/**
 * The public boundary. Server components call these serialisers; client components receive only
 * their output. In production that output contains verified claims only and no internal notes,
 * so nothing unverified can reach HTML, the RSC payload or a JS chunk.
 */
export type Pub = { text: string; status: ClaimStatus; note?: string };

export function pub(c: Claim<string>): Pub | null {
  if (!isPublishable(c)) return null;
  return isContentPreview ? { text: c.value, status: c.status, note: c.note } : { text: c.value, status: c.status };
}

const pubs = (cs: Claim<string>[]) => cs.map(pub).filter((p): p is Pub => p !== null);

/* ── Profile ─────────────────────────────────────────────────────────── */
export const publicProfile = () => ({
  name: pub(profile.name),
  title: pub(profile.title),
  experienceYears: pub(profile.experienceYears),
  location: pub(profile.location),
  currentCompany: pub(profile.currentCompany),
  previousCompany: pub(profile.previousCompany),
  github: pub(profile.github),
  linkedin: pub(profile.linkedin),
  email: pub(profile.email),
  availability: pub(profile.availability),
});
export type PublicProfile = ReturnType<typeof publicProfile>;

export const publicCopy = () => ({
  heroLines: pubs(copy.heroLines),
  heroSummary: pub(copy.heroSummary),
  workIntro: pub(copy.workIntro),
  expertiseIntro: pub(copy.expertiseIntro),
  engineeringIntro: pub(copy.engineeringIntro),
  journeyIntro: pub(copy.journeyIntro),
  labIntro: pub(copy.labIntro),
  contactLine: pub(copy.contactLine),
});
export type PublicCopy = ReturnType<typeof publicCopy>;

/* ── Projects ────────────────────────────────────────────────────────── */
const RANK: Record<ClaimStatus, number> = { verified: 2, unverified: 1, missing: 0 };
/** The employer shown on a case study is only as verified as both the link and the company name. */
function employerClaim(p: Project): Claim<string> {
  if (p.employer.value === "[employer]") return { ...p.employer, value: "[Employer]" };
  const company = experience.find((r) => r.id === p.employer.value)!.company;
  const status = RANK[company.status] < RANK[p.employer.status] ? company.status : p.employer.status;
  return { value: company.value, status, note: p.employer.note };
}

function toPublicProject(p: Project) {
  const name = pub(p.name);
  if (!name) return null; // a project without a publishable name is not published at all
  return {
    slug: p.slug,
    domain: p.domain,
    category: p.category,
    accent: p.accent,
    stack: pubs(p.stack),
    visuals: p.visuals,
    disclosure: p.disclosure,
    name,
    tagline: pub(p.tagline),
    employer: isPublishable(p.employer) && p.employer.value !== "[employer]" ? p.employer.value : null,
    employerName: pub(employerClaim(p)),
    context: pub(p.context),
    markets: pub(p.markets),
    role: pub(p.role),
    period: pub(p.period),
    overview: pub(p.overview),
    contributions: pubs(p.contributions),
    challenges: p.challenges
      .map((c) => ({ title: pub(c.title), detail: pub(c.detail) }))
      .filter((c): c is { title: Pub; detail: Pub } => c.title !== null && c.detail !== null),
    outcome: pub(p.outcome),
    appStore: pub(p.appStore),
    product: {
      appStoreName: pub(p.product.appStoreName),
      publisher: pub(p.product.publisher),
      industry: pub(p.product.industry),
      platforms: pub(p.product.platforms),
      summary: pub(p.product.summary),
      features: pubs(p.product.features),
    },
    architecture: pub(p.architecture),
    permissions: { branding: pub(p.permissions.branding), screenshots: pub(p.permissions.screenshots) },
  };
}
export type PublicProject = NonNullable<ReturnType<typeof toPublicProject>>;

export const publicProjects = (): PublicProject[] =>
  projects.map(toPublicProject).filter((p): p is PublicProject => p !== null);

export const publicProject = (slug: string) => publicProjects().find((p) => p.slug === slug) ?? null;

/* ── Career, expertise, education ────────────────────────────────────── */
export const publicExperience = () =>
  experience
    .map((r) => ({
      id: r.id,
      company: pub(r.company),
      about: pub(r.about),
      title: pub(r.title),
      start: pub(r.start),
      end: pub(r.end),
      location: pub(r.location),
      highlights: pubs(r.highlights),
      stack: pubs(r.stack),
      projects: publicProjects().filter((p) => p.employer === r.id).map((p) => ({ slug: p.slug, name: p.name, accent: p.accent })),
    }))
    .filter((r) => r.company !== null);
export type PublicRole = ReturnType<typeof publicExperience>[number];

export const publicExpertise = () =>
  expertise
    .map((g) => ({ id: g.id, title: g.title, summary: pub(g.summary), items: pubs(g.items) }))
    .filter((g) => g.items.length > 0);
export type PublicExpertiseGroup = ReturnType<typeof publicExpertise>[number];

export const publicEducation = () => {
  const institution = pub(education.institution);
  if (!institution) return null;
  return { institution, degree: pub(education.degree), period: pub(education.period) };
};

/* ── Writing & Lab ───────────────────────────────────────────────────── */
export const publicArticles = () =>
  articles
    .filter((a) => a.status === "verified" || isContentPreview)
    .map((a) => (isContentPreview ? a : { ...a, note: undefined }));

export const publicLabItems = () =>
  labItems
    .map((i) => ({ kind: i.kind, tags: i.tags, title: pub(i.title), summary: pub(i.summary), url: pub(i.url) }))
    .filter((i): i is typeof i & { title: Pub } => i.title !== null);
export type PublicLabItem = ReturnType<typeof publicLabItems>[number];

/* ── Site structure ──────────────────────────────────────────────────── */
/**
 * Which sections have publishable content. Navigation, footer and the homepage only link to (or
 * render) sections that exist, so production never shows empty sections or dead anchors.
 */
export const publicSections = () => {
  const p = publicProfile();
  return {
    work: publicProjects().length > 0,
    expertise: publicExpertise().length > 0,
    journey: publicExperience().length > 0,
    writing: publicArticles().length > 0,
    contact: Boolean(p.email || p.linkedin || p.github),
  };
};
export type PublicSections = ReturnType<typeof publicSections>;
