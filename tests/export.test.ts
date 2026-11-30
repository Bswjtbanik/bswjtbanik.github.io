/**
 * Leak check for the production export. Run after `pnpm build` (never after build:preview):
 *   pnpm test:export
 * Fails if any non-verified claim, internal note, drafted copy or unpublished article text appears
 * anywhere in out/ — HTML, RSC payloads or JS chunks.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { articles } from "@/content/articles";
import { copy } from "@/content/copy";
import { experience } from "@/content/experience";
import { expertise } from "@/content/expertise";
import { labItems } from "@/content/lab";
import { education, profile } from "@/content/profile";
import { assetManifest, isApproved } from "@/content/assets";
import { projects } from "@/content/projects";
import type { Claim } from "@/content/schema";

const OUT = path.resolve("out");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

const claims: Claim<string>[] = [
  ...Object.values(profile),
  ...Object.values(education),
  ...Object.values(copy).flat(),
  ...experience.flatMap((r) => [r.company, r.about, r.title, r.start, r.end, r.location, ...r.highlights, ...r.stack]),
  ...projects.flatMap((p) => [
    p.name, p.tagline, p.context, p.markets, p.role, p.period, p.overview, p.outcome, p.appStore, p.architecture,
    p.permissions.branding, p.permissions.screenshots,
    p.product.appStoreName, p.product.publisher, p.product.industry, p.product.platforms, p.product.summary, ...p.product.features,
    ...p.stack, ...p.contributions, ...p.challenges.flatMap((c) => [c.title, c.detail]),
  ]),
  ...expertise.flatMap((g) => [g.summary, ...g.items]),
  ...labItems.flatMap((i) => [i.title, i.summary, i.url]),
  ...Object.values(assetManifest.projects).flatMap((a) => [
    a.source,
    ...[a.icon, ...a.screenshots].flatMap((e) => [e.permission, e.review]),
    ...a.screenshots.map((s) => s.caption),
  ]),
] as Claim<string>[];

/** Strings that may legitimately appear in non-claim content (diagrams, code samples, UI labels). */
const ALLOWED = new Set([
  "Present",
  "Bangladesh",
  "Swift",
  "UIKit",
  "SwiftUI",
  "Combine",
  "MVVM",
  "TestFlight", // generic CI/CD diagram in the Lab
  "Travel", // category / domain UI label
  "Secure Enclave", // label in the generic banking reference-architecture diagram
]);

/** A string verified anywhere is public (e.g. "GoZayaan" as employer and as a product name). */
const published = new Set(claims.filter((c) => c.status === "verified").map((c) => c.value.trim()));

const forbidden = [
  ...claims.filter((c) => c.status !== "verified" && !published.has(c.value.trim())).map((c) => c.value),
  ...claims.flatMap((c) => (c.note ? [c.note] : [])),
  ...articles.filter((a) => a.status !== "verified").flatMap((a) => [a.title, a.dek, ...(a.note ? [a.note] : [])]),
]
  .map((s) => s.trim())
  .filter((s) => s.length >= 5 && !ALLOWED.has(s));

describe.runIf(existsSync(OUT))("production export", () => {
  const corpus = files(OUT)
    .filter((f) => /\.(html|txt|js|json|xml)$/.test(f))
    .map((f) => [path.relative(OUT, f), readFileSync(f, "utf8")] as const);

  it("was built without CONTENT_PREVIEW", () => {
    expect(process.env.NEXT_PUBLIC_CONTENT_PREVIEW).not.toBe("1");
  });

  it("contains no unverified claims, notes or unpublished articles", () => {
    const leaks = forbidden.flatMap((s) => {
      const escaped = JSON.stringify(s).slice(1, -1);
      // Short values must match as whole words (e.g. "Adjust" must not match React's "fontSizeAdjust").
      const word = s.length < 12 ? new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`) : null;
      const hit = corpus.find(([, text]) => (word ? word.test(text) : text.includes(s) || text.includes(escaped)));
      return hit ? [`"${s.slice(0, 60)}" in ${hit[0]}`] : [];
    });
    expect(leaks).toEqual([]);
  });

  it("does not ship the unpublished article body", () => {
    const body = "The fix is a rule, not a retry loop";
    expect(corpus.filter(([, t]) => t.includes(body)).map(([f]) => f)).toEqual([]);
  });
});

describe("production export — project assets", () => {
  const dir = path.join(OUT, "projects");
  const approved = new Set(
    Object.entries(assetManifest.projects).flatMap(([slug, a]) =>
      [a.icon, ...a.screenshots].filter(isApproved).map((e) => `${slug}/${e.file.replace(/\.[^.]+$/, "")}`),
    ),
  );

  it("contains only assets whose permission and review are verified", () => {
    if (!existsSync(dir)) return;
    const shipped = files(dir).map((f) => path.relative(dir, f)).filter((f) => !f.endsWith(".gitkeep"));
    const unapproved = shipped.filter((f) => {
      const m = /^([^/]+)\/([^/]+?)\.\d+x\d+(?:\.w\d+)?\.(avif|webp)$/.exec(f);
      return !m || !approved.has(`${m[1]}/${m[2]}`);
    });
    expect(unapproved).toEqual([]);
  });
});
