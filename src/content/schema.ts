import { z } from "zod";

/**
 * Every factual claim (and every piece of drafted copy) carries provenance.
 *  - verified:   confirmed by Biswajit for publication
 *  - unverified: working copy (owner's brief, the June 2026 page, or drafted copy) awaiting review
 *  - missing:    no real content yet; `value` is a bracketed development-only placeholder
 *
 * Production builds render only `verified` claims. Preview builds (dev, or
 * NEXT_PUBLIC_CONTENT_PREVIEW=1) render everything, visibly badged.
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
export const UrlClaim = claim(z.union([z.url(), z.string().regex(/^\[.+\]$/)]));

export const ProfileSchema = z.object({
  name: StringClaim,
  title: StringClaim,
  experienceYears: StringClaim,
  location: StringClaim,
  currentCompany: StringClaim,
  previousCompany: StringClaim,
  github: UrlClaim,
  linkedin: UrlClaim,
  email: StringClaim,
  availability: StringClaim,
});

export const CompanyId = z.enum(["gozayaan", "cibl"]);
export type CompanyId = z.infer<typeof CompanyId>;

export const RoleSchema = z.object({
  id: CompanyId,
  company: StringClaim,
  about: StringClaim,
  title: StringClaim,
  start: StringClaim,
  end: StringClaim,
  location: StringClaim,
  highlights: z.array(StringClaim),
  /** Technologies are claims too: nothing about Biswajit's stack is published until confirmed. */
  stack: z.array(StringClaim),
});

export const EducationSchema = z.object({
  institution: StringClaim,
  degree: StringClaim,
  period: StringClaim,
});

/** Drives the illustrative wireframes and reference architecture. */
export const ProjectDomain = z.enum(["travel", "remittance", "lending", "banking", "payments"]);
/** Editorial grouping used for filtering on this site. */
export const ProjectCategory = z.enum(["travel-tech", "fintech", "digital-banking"]);

/**
 * Public facts about the product itself (App Store listing, official site). These describe the
 * app, never Biswajit's part in it, and still stay unverified until he confirms them.
 */
export const ProductInfoSchema = z.object({
  /** The name exactly as the App Store lists it, which can differ from the product's common name. */
  appStoreName: StringClaim,
  publisher: StringClaim,
  industry: StringClaim,
  platforms: StringClaim,
  summary: StringClaim,
  features: z.array(StringClaim),
});

export const ChallengeSchema = z.object({ title: StringClaim, detail: StringClaim });

export const ProjectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: StringClaim,
  tagline: StringClaim,
  domain: ProjectDomain,
  category: ProjectCategory,
  /** Project accent chosen for this site — not a reproduction of the client's brand palette. */
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  employer: claim(z.union([CompanyId, z.literal("[employer]")])),
  context: StringClaim,
  markets: StringClaim,
  role: StringClaim,
  period: StringClaim,
  overview: StringClaim,
  contributions: z.array(StringClaim),
  challenges: z.array(ChallengeSchema),
  outcome: StringClaim,
  appStore: UrlClaim,
  product: ProductInfoSchema,
  stack: z.array(StringClaim),
  /** Non-confidential notes on how Biswajit's part of the app was structured. */
  architecture: StringClaim,
  /** Screens are illustrative wireframes until authorised public screenshots exist. */
  visuals: z.enum(["illustrative", "authorised-screenshots"]),
  /** Written permission to show the product's name/logo and official screenshots. */
  permissions: z.object({ branding: StringClaim, screenshots: StringClaim }),
  disclosure: z.string(),
});

export const ExpertiseGroupSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: StringClaim,
  items: z.array(StringClaim),
});

export const ArticleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  dek: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$|^\[.+\]$/),
  tags: z.array(z.string()),
  /** The whole article is one claim: authored and approved by Biswajit, or not published. */
  status: ClaimStatus,
  note: z.string().optional(),
});

export const LabItemSchema = z.object({
  kind: z.enum(["github", "experiment"]),
  title: StringClaim,
  summary: StringClaim,
  url: UrlClaim,
  tags: z.array(z.string()),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ExpertiseGroup = z.infer<typeof ExpertiseGroupSchema>;
export type ArticleMeta = z.infer<typeof ArticleSchema>;
export type LabItem = z.infer<typeof LabItemSchema>;
