import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function load(mode: "production" | "preview") {
  vi.stubEnv("NODE_ENV", "production");
  if (mode === "preview") vi.stubEnv("NEXT_PUBLIC_CONTENT_PREVIEW", "1");
  vi.resetModules();
  return import("./public");
}

describe("public boundary — production", () => {
  it("publishes nothing that is not verified", async () => {
    const pub = await load("production");
    expect(pub.publicProjects()).toEqual([]);
    expect(pub.publicExperience()).toEqual([]);
    expect(pub.publicExpertise()).toEqual([]);
    expect(pub.publicArticles()).toEqual([]);
    expect(pub.publicLabItems()).toEqual([]);
    expect(pub.publicEducation()).toBeNull();
    expect(Object.values(pub.publicProfile()).every((v) => v === null)).toBe(true);
    expect(pub.publicCopy().heroLines).toEqual([]);
  });
});

describe("public boundary — preview", () => {
  it("exposes all seven projects with notes for review", async () => {
    const pub = await load("preview");
    const projects = pub.publicProjects();
    expect(projects).toHaveLength(7);
    expect(projects[0].name.note).toBeUndefined(); // GoZayaan name has no note
    expect(projects.some((p) => p.contributions.some((c) => c.note))).toBe(true);
  });

  it("never invents a GoZayaan joining date", async () => {
    const pub = await load("preview");
    const gz = pub.publicExperience().find((r) => r.id === "gozayaan")!;
    expect(gz.start?.status).toBe("missing");
    expect(gz.start?.text).toMatch(/^\[.+\]$/);
  });

  it("links projects to roles only through the employer claim", async () => {
    const pub = await load("preview");
    const cibl = pub.publicExperience().find((r) => r.id === "cibl")!;
    expect(cibl.projects.map((p) => p.slug).sort()).toEqual(["myprime", "national-bank", "nrbc-planet"]);
  });
});

describe("client/server boundary", () => {
  const RAW = /from\s+["']@\/content\/(profile|projects|experience|expertise|copy|lab|articles|public)["']/;
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = path.join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) ? [p] : [];
    });

  it("client components never import raw content modules (type-only imports are fine)", () => {
    const offenders = walk(path.resolve("src")).filter((f) => {
      const src = readFileSync(f, "utf8");
      if (!/^["']use client["']/m.test(src)) return false;
      return src.split("\n").some((line) => RAW.test(line) && !/^\s*import\s+type\b/.test(line));
    });
    expect(offenders.map((f) => path.relative(process.cwd(), f))).toEqual([]);
  });
});
