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
    // Only the owner-confirmed GoZayaan company and dates are public; title, highlights and stack are not.
    expect(pub.publicExperience()).toEqual([
      expect.objectContaining({ id: "gozayaan", company: { text: "GoZayaan", status: "verified" }, title: null, highlights: [], stack: [], projects: [] }),
    ]);
    expect(pub.publicExpertise()).toEqual([]);
    expect(pub.publicArticles()).toEqual([]);
    expect(pub.publicLabItems()).toEqual([]);
    expect(pub.publicEducation()).toBeNull();
    expect(Object.values(pub.publicProfile()).every((v) => v === null)).toBe(true);
    expect(pub.publicCopy().heroLines).toEqual([]);
  });
});

describe("public boundary — preview", () => {
  it("exposes all eight projects, in the owner's order, with notes for review", async () => {
    const pub = await load("preview");
    const projects = pub.publicProjects();
    expect(projects.map((p) => p.slug)).toEqual([
      "gozayaan", "hometown", "hometown-loan", "myprime", "iconnect", "nbl-ipower", "nrbc-planet", "shahjalal-touchpay",
    ]);
    expect(projects[0].name.note).toMatch(/branding permission/);
    expect(projects.some((p) => p.contributions.some((c) => c.note))).toBe(true);
  });

  it("groups projects into the three site categories", async () => {
    const pub = await load("preview");
    const by = (c: string) => pub.publicProjects().filter((p) => p.category === c).map((p) => p.slug);
    expect(by("travel-tech")).toEqual(["gozayaan"]);
    expect(by("fintech")).toEqual(["hometown", "hometown-loan"]);
    expect(by("digital-banking")).toHaveLength(5);
  });

  it("keeps scope, stack, employment and permissions gated rather than inferred from public listings", async () => {
    const { projects } = await import("./projects");
    for (const p of projects) {
      expect(p.permissions.branding.status, p.slug).toBe("missing");
      expect(p.permissions.screenshots.status, p.slug).toBe("missing");
      expect(p.visuals, p.slug).toBe("illustrative");
      expect(p.architecture.status, p.slug).toBe("missing");
      expect(p.role.status, p.slug).toBe("missing");
      for (const c of [...p.stack, ...p.contributions]) expect(c.status, p.slug).not.toBe("verified");
      for (const f of [p.product.summary, ...p.product.features]) expect(f.note, p.slug).toMatch(/App Store listing/);
    }
    for (const slug of ["iconnect", "shahjalal-touchpay"]) {
      const p = projects.find((x) => x.slug === slug)!;
      expect(p.employer.status, slug).toBe("missing"); // not named in the owner's list
      expect(p.contributions.every((c) => c.status === "missing"), slug).toBe(true);
    }
    for (const p of projects) expect(p.name.status, p.slug).not.toBe("verified"); // branding permission pending
  });

  it("publishes the owner-supplied MyPrime App Store link verbatim", async () => {
    const { projects } = await import("./projects");
    const mp = projects.find((p) => p.slug === "myprime")!;
    expect(mp.appStore).toMatchObject({ value: "https://apps.apple.com/us/app/myprime/id1351821868", status: "verified" });
  });

  it("uses the owner-confirmed GoZayaan dates and leaves the CIBL overlap flagged, not adjusted", async () => {
    const pub = await load("preview");
    const [gz, cibl] = ["gozayaan", "cibl"].map((id) => pub.publicExperience().find((r) => r.id === id)!);
    expect(gz.start).toMatchObject({ text: "Sep 2021", status: "verified" });
    expect(gz.end).toMatchObject({ text: "Present", status: "verified" });
    expect(cibl.end).toMatchObject({ text: "Sep 2025", status: "unverified" });
    expect(cibl.end?.note).toMatch(/OVERLAP/);
  });

  it("files Hometown and Hometown Loan under GoZayaan", async () => {
    const pub = await load("preview");
    const gz = pub.publicExperience().find((r) => r.id === "gozayaan")!;
    expect(gz.projects.map((p) => p.slug)).toEqual(["gozayaan", "hometown", "hometown-loan"]);
    const ht = pub.publicProject("hometown")!;
    expect(ht.employerName).toMatchObject({ text: "GoZayaan", status: "verified" });
  });

  it("never shows an employer as more verified than the company name itself", async () => {
    const pub = await load("preview");
    expect(pub.publicProject("myprime")!.employerName?.status).toBe("unverified");
    expect(pub.publicProject("iconnect")!.employerName?.status).toBe("missing");
  });

  it("links projects to roles only through the employer claim", async () => {
    const pub = await load("preview");
    const cibl = pub.publicExperience().find((r) => r.id === "cibl")!;
    expect(cibl.projects.map((p) => p.slug).sort()).toEqual(["myprime", "nbl-ipower", "nrbc-planet"]);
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
