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
    ...p.contributions,
  ]),
];

describe("content layer", () => {
  it("covers the eight featured projects with unique slugs", () => {
    expect(projects.map((p) => p.slug)).toEqual([
      "gozayaan",
      "hometown",
      "hometown-loan",
      "myprime",
      "shimanto-bank",
      "nrbc-planet",
      "shahjalal-touchpay",
      "national-bank",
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

  it("does not mark anything verified until the owner confirms it", () => {
    // Flip this expectation deliberately once claims are confirmed.
    expect(allClaims().filter((c) => c.status === "verified")).toHaveLength(0);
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
