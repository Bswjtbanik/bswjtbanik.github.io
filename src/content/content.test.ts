import { afterEach, describe, expect, it, vi } from "vitest";
import { experience } from "./experience";
import { profile } from "./profile";
import { projects } from "./projects";
import type { Claim } from "./schema";

const allClaims = (): Claim<string>[] => [
  ...Object.values(profile),
  ...experience.flatMap((r) => [
    r.company,
    r.title,
    r.start,
    r.end,
    r.location,
    ...r.highlights,
  ]),
  ...projects.flatMap((p) => [
    p.name,
    p.tagline,
    p.context,
    p.markets,
    p.appStore,
    p.employer,
    ...p.contributions,
  ]) as Claim<string>[],
];

describe("content layer", () => {
  it("covers the eight featured projects with unique slugs", () => {
    expect(projects.map((p) => p.slug)).toEqual([
      "gozayaan",
      "hometown",
      "hometown-loan",
      "myprime",
      "connect-internet-banking",
      "nblipower",
      "nrbc-planet",
      "shahjalal-touchpay",
    ]);
    expect(new Set(projects.map((p) => p.accent)).size).toBe(projects.length);
  });

  it("labels every project visual as illustrative until screenshots are authorised", () => {
    for (const p of projects) {
      if (p.visuals === "illustrative")
        expect(p.disclosure).toMatch(/illustrative/i);
    }
  });

  it("uses bracketed placeholders for every missing claim, so they are easy to spot", () => {
    for (const c of allClaims().filter((c) => c.status === "missing")) {
      expect(c.value).toMatch(/^\[.+\]$/);
    }
  });

  it("marks only owner-confirmed facts as verified, each citing the confirmation", () => {
    const verified = allClaims().filter((c) => c.status === "verified");
    // Extend this list deliberately as Biswajit confirms more claims.
    expect(verified.map((c) => c.value).sort()).toEqual(
      [
        "GoZayaan", "CIBL Technology Consultants Ltd.", // profile: current and previous company
        "bswjtbanik@gmail.com", // profile: public contact email
        "GoZayaan", "Sep 2021", "Present", // GoZayaan: September 2021 – Present
        "CIBL Technology Consultants Ltd.", "Aug 2018", "Sep 2021", // CIBL: August 2018 – September 2021
        "gozayaan", "gozayaan", "gozayaan", // GoZayaan, Hometown, Hometown Loan
        "cibl", "cibl", "cibl", "cibl", "cibl", // the five banking apps
        "https://apps.apple.com/us/app/myprime/id1351821868",
      ].sort(),
    );
    for (const c of verified) expect(c.note).toMatch(/(Confirmed|Provided) by Biswajit/);
  });
});

describe("visibility gate", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const load = async (env: string, preview?: string) => {
    vi.stubEnv("NODE_ENV", env);
    if (preview) vi.stubEnv("NEXT_PUBLIC_CONTENT_PREVIEW", preview);
    vi.resetModules();
    return import("./visibility");
  };

  const unverified: Claim<string> = { value: "x", status: "unverified" };
  const missing: Claim<string> = { value: "[x]", status: "missing" };
  const verified: Claim<string> = { value: "x", status: "verified" };

  it("production shows only verified claims", async () => {
    const v = await load("production");
    expect(v.isPublishable(verified)).toBe(true);
    expect(v.isPublishable(unverified)).toBe(false);
    expect(v.isPublishable(missing)).toBe(false);
    expect(v.show(unverified)).toBeUndefined();
  });

  it("preview builds show everything", async () => {
    const v = await load("production", "1");
    expect(v.isPublishable(unverified)).toBe(true);
    expect(v.isPublishable(missing)).toBe(true);
  });

  it("development shows everything", async () => {
    const v = await load("development");
    expect(v.publishable([verified, unverified, missing])).toHaveLength(3);
  });
});
