import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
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
  it("publishes exactly the launch content: identity, timeline, factual project references — nothing unconfirmed", async () => {
    const pub = await load("production");
    // Identity and contact are fully public.
    const profile = pub.publicProfile();
    expect(Object.entries(profile).filter(([, v]) => v === null).map(([k]) => k)).toEqual([]);
    expect(profile.email?.text).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/);
    expect(pub.publicCopy().heroLines.map((l) => l.text).join(" ")).toBe("Engineering exceptional mobile experiences.");
    expect(pub.publicCopy().workIntro).toBeNull(); // drafted copy stays private
    // Timeline: both employers with dates and titles; highlights and stack stay private.
    expect(pub.publicExperience().map((r) => [r.company?.text, r.title?.text, r.start?.text, r.end?.text, r.highlights, r.stack])).toEqual([
      ["GoZayaan", "Senior Software Engineer — iOS", "Sep 2021", "Present", [], []],
      ["CIBL Technology Consultants Ltd.", "iOS Engineering", "Aug 2018", "Sep 2021", [], []],
    ]);
    expect(pub.publicEducation()).toMatchObject({ degree: { text: "Bachelor of Science in Computer Science and Engineering" }, period: null });
    // Projects: factual references only.
    const projects = pub.publicProjects();
    expect(projects).toHaveLength(8);
    for (const p of projects) {
      expect([p.tagline, p.role, p.period, p.overview, p.outcome, p.architecture], p.slug).toEqual([null, null, null, null, null, null]);
      expect([p.contributions, p.stack, p.challenges], p.slug).toEqual([[], [], []]);
      expect(p.appStore?.text, p.slug).toMatch(/^https:\/\/apps\.apple\.com\//);
      expect(p.employerName?.status, p.slug).toBe("verified");
      expect(p.assets, p.slug).toEqual({ icon: null, shots: [], storeShots: [], source: null }); // no asset is approved yet
      expect(p.permissions, p.slug).toEqual({ branding: null, screenshots: null });
    }
    // Every linked section renders; nothing optional leaves an empty shell.
    expect(pub.publicSections()).toEqual({ work: true, expertise: true, about: true, journey: true, writing: false, contact: true });
    expect(pub.publicArticles()).toEqual([]);
    expect(pub.publicLabItems()).toEqual([]);
  });
});

describe("public boundary — preview", () => {
  it("exposes all eight projects, in the owner's order, with notes for review", async () => {
    const pub = await load("preview");
    const projects = pub.publicProjects();
    expect(projects.map((p) => p.slug)).toEqual([
      "gozayaan", "hometown", "hometown-loan", "myprime", "connect-internet-banking", "nblipower", "nrbc-planet", "shahjalal-touchpay",
    ]);
    expect(projects[0].name.note).toMatch(/factual project reference/i);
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
      for (const c of [p.tagline, p.outcome, p.period, p.overview]) expect(c.status, p.slug).not.toBe("verified");
    }
  });

  it("publishes the owner-supplied MyPrime App Store link verbatim", async () => {
    const { projects } = await import("./projects");
    const mp = projects.find((p) => p.slug === "myprime")!;
    expect(mp.appStore).toMatchObject({ value: "https://apps.apple.com/us/app/myprime/id1351821868", status: "verified" });
  });

  it("uses the owner-confirmed employment history with no overlap", async () => {
    const pub = await load("preview");
    const [gz, cibl] = ["gozayaan", "cibl"].map((id) => pub.publicExperience().find((r) => r.id === id)!);
    expect([gz.start, gz.end].map((d) => d?.text)).toEqual(["Sep 2021", "Present"]);
    expect([cibl.start, cibl.end].map((d) => d?.text)).toEqual(["Aug 2018", "Sep 2021"]);
    for (const d of [gz.start, gz.end, cibl.start, cibl.end]) expect(d?.status).toBe("verified");
  });

  it("files Hometown and Hometown Loan under GoZayaan", async () => {
    const pub = await load("preview");
    const gz = pub.publicExperience().find((r) => r.id === "gozayaan")!;
    expect(gz.projects.map((p) => p.slug)).toEqual(["gozayaan", "hometown", "hometown-loan"]);
    const ht = pub.publicProject("hometown")!;
    expect(ht.employerName).toMatchObject({ text: "GoZayaan", status: "verified" });
  });

  it("separates the employer (CIBL) from the client bank", async () => {
    const pub = await load("preview");
    const nbl = pub.publicProject("nblipower")!;
    expect(nbl.employerName).toMatchObject({ text: "CIBL Technology Consultants Ltd.", status: "verified" });
    expect(nbl.context).toMatchObject({ text: "National Bank PLC", status: "verified" });
    expect(nbl.product.appStoreName?.text).toBe("NBL Apps");
  });

  it("links projects to roles only through the employer claim", async () => {
    const pub = await load("preview");
    const cibl = pub.publicExperience().find((r) => r.id === "cibl")!;
    expect(cibl.projects.map((p) => p.slug).sort()).toEqual(["connect-internet-banking", "myprime", "nblipower", "nrbc-planet", "shahjalal-touchpay"]);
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

describe("project assets at the boundary", () => {
  const roots: string[] = [];
  afterEach(() => {
    vi.restoreAllMocks();
    for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
  });
  function fakePublic(files: string[]) {
    const root = mkdtempSync(path.join(tmpdir(), "pub-"));
    roots.push(root);
    for (const f of files) {
      mkdirSync(path.dirname(path.join(root, "public/projects", f)), { recursive: true });
      writeFileSync(path.join(root, "public/projects", f), "");
    }
    vi.spyOn(process, "cwd").mockReturnValue(root);
  }

  it("never hands unapproved (preview-folder) assets to production pages", async () => {
    fakePublic(["gozayaan/preview/home.1179x2556.webp", "gozayaan/preview/icon.512x512.webp"]);
    vi.stubEnv("NODE_ENV", "production");
    vi.resetModules();
    const { projects } = await import("./projects");
    const gz = projects.find((p) => p.slug === "gozayaan")!;
    gz.name = { ...gz.name, status: "verified" }; // pretend the project itself were public
    const pub = await import("./public");
    const p = pub.publicProject("gozayaan")!;
    expect(p.assets).toEqual({ icon: null, shots: [], storeShots: [], source: null });
  });

  it("shows pending assets in preview, flagged as not approved, with size from the file name", async () => {
    fakePublic(["gozayaan/preview/home.1179x2556.webp", "gozayaan/preview/home.1179x2556.avif", "gozayaan/preview/home.1179x2556.w480.avif", "gozayaan/preview/home.1179x2556.w480.webp"]);
    const pub = await load("preview");
    const shot = pub.publicProject("gozayaan")!.assets.shots[0];
    expect(shot).toMatchObject({ webp: "/projects/gozayaan/preview/home.1179x2556.webp", width: 1179, height: 2556, widths: [480], approved: false, kind: "home" });
    expect(pub.publicProject("hometown")!.assets.shots).toEqual([]); // fallback: wireframes
  });
});

describe("App Store listing images", () => {
  afterEach(() => vi.restoreAllMocks());
  it("are kept out of device frames and offered separately", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "store-"));
    for (const f of ["appstore-1.1242x2208.webp", "appstore-1.1242x2208.avif"]) {
      mkdirSync(path.join(root, "public/projects/myprime/preview"), { recursive: true });
      writeFileSync(path.join(root, "public/projects/myprime/preview", f), "");
    }
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const pub = await load("preview");
    const a = pub.publicProject("myprime")!.assets;
    expect(a.shots).toEqual([]); // device mockups keep their wireframes
    expect(a.storeShots.map((s) => [s.kind, s.approved])).toEqual([["store", false]]);
    rmSync(root, { recursive: true, force: true });
  });
});
