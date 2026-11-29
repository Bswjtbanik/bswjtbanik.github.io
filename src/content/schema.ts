import { z } from "zod";

/**
 * Every factual claim on the site carries provenance.
 *  - verified:   confirmed by Biswajit for publication
 *  - unverified: working copy (e.g. from the 2025 page or the owner's brief) awaiting confirmation
 *  - missing:    no real content yet; `value` is a development-only placeholder
 *
 * Production builds render only `verified` claims. Local preview builds (CONTENT_PREVIEW=1)
 * render everything, with non-verified claims visibly badged.
 */
export const ClaimStatus = z.enum(["verified", "unverified", "missing"]);
export type ClaimStatus = z.infer<typeof ClaimStatus>;

export const claim = <T extends z.ZodType>(value: T) =>
  z.object({
    value,
    status: ClaimStatus,
    note: z.string().optional(),
  });

export type Claim<T> = { value: T; status: ClaimStatus; note?: string };

export const StringClaim = claim(z.string().min(1));

export const ProfileSchema = z.object({
  name: StringClaim,
  title: StringClaim,
  experienceYears: StringClaim,
  location: StringClaim,
  currentCompany: StringClaim,
  previousCompany: StringClaim,
  education: StringClaim,
  github: claim(z.url()),
  linkedin: claim(z.url()),
  email: claim(z.string()),
  summary: StringClaim,
});

export const RoleSchema = z.object({
  company: StringClaim,
  title: StringClaim,
  start: StringClaim,
  end: StringClaim,
  location: StringClaim,
  highlights: z.array(StringClaim),
  stack: z.array(z.string()),
});

export const ProjectDomain = z.enum([
  "travel",
  "remittance",
  "lending",
  "banking",
  "payments",
]);

export const ProjectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: StringClaim,
  tagline: StringClaim,
  domain: ProjectDomain,
  /** Project-specific accent, chosen by us — not a reproduction of the client's brand palette. */
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  context: StringClaim,
  markets: StringClaim,
  contributions: z.array(StringClaim),
  stack: z.array(z.string()),
  /** Screens are illustrative wireframes until authorised public screenshots exist. */
  visuals: z.enum(["illustrative", "authorised-screenshots"]),
  disclosure: z.string(),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type Project = z.infer<typeof ProjectSchema>;
