// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { projects } from "@/content/projects";
import { APPS, fetchAppAssets } from "../../scripts/fetch-app-assets";

/** A fake App Store: Lookup API + image CDN, serving generated flat-colour PNGs. No network. */
let root: string;
let listing: Record<string, unknown>;
let shotColour = "#222222";
const png = (w: number, h: number, bg: string) => sharp({ create: { width: w, height: h, channels: 3, background: bg } }).png().toBuffer();

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "fetch-"));
  mkdirSync(path.join(root, "src/content"), { recursive: true });
  const blank = { value: "[x]", status: "missing" };
  writeFileSync(
    path.join(root, "src/content/assets.json"),
    JSON.stringify({ projects: { myprime: { source: blank, icon: { file: "icon.png", permission: blank, review: blank }, screenshots: [{ file: "home.png", kind: "home", caption: blank, permission: blank, review: blank }] } } }),
  );
  listing = {
    trackId: 1351821868,
    trackName: "MyPrime",
    sellerName: "Prime Bank Limited",
    bundleId: "bd.com.primebank.pib.primebank",
    trackViewUrl: "https://apps.apple.com/us/app/myprime/id1351821868?uo=4",
    version: "2.0.34",
    artworkUrl512: "https://cdn.test/icon/512x512bb.jpg",
    screenshotUrls: ["https://cdn.test/s1/392x696bb.png", "https://cdn.test/s2/392x696bb.png"],
  };
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.startsWith("https://itunes.apple.com/lookup")) {
      const country = new URL(url).searchParams.get("country");
      const results = country === "bd" ? [] : [listing]; // mirrors the real API: nothing for "bd"
      return new Response(JSON.stringify({ resultCount: results.length, results }));
    }
    expect(url).toMatch(/\/9999x9999bb\.png$/); // always asks the CDN for the native size
    const buf = url.includes("/icon/") ? await png(1024, 1024, "#3366ff") : await png(1242, 2208, shotColour);
    return new Response(new Uint8Array(buf));
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  rmSync(root, { recursive: true, force: true });
});

const manifest = () => JSON.parse(readFileSync(path.join(root, "src/content/assets.json"), "utf8")).projects.myprime;
const run = () => fetchAppAssets({ root, only: ["myprime"], log: () => {} });

describe("fetch-app-assets", () => {
  it("pins every portfolio project to exactly one App Store identity", () => {
    expect(Object.keys(APPS).sort()).toEqual(projects.map((p) => p.slug).sort());
  });

  it("downloads the native icon and listing screenshots into the private folder", async () => {
    const [r] = await run();
    expect(r.ok).toBe(true);
    const dir = path.join(root, "assets/projects/myprime");
    for (const f of ["icon.png", "appstore-1.png", "appstore-2.png", "appstore.json"]) expect(existsSync(path.join(dir, f)), f).toBe(true);
    const record = JSON.parse(readFileSync(path.join(dir, "appstore.json"), "utf8"));
    expect(record).toMatchObject({ id: 1351821868, developer: "Prime Bank Limited", storefront: "my", url: "https://apps.apple.com/us/app/myprime/id1351821868" });
  });

  it("records provenance but never grants permission", async () => {
    await run();
    const m = manifest();
    expect(m.store).toMatchObject({ bundleId: "bd.com.primebank.pib.primebank", icon: { width: 1024, height: 1024 } });
    expect(m.icon.permission.status).toBe("missing");
    const store = m.screenshots.filter((s: { kind: string }) => s.kind === "store");
    expect(store).toHaveLength(2); // App Store images are never classed as device screens
    expect(store.every((s: { permission: { status: string } }) => s.permission.status === "missing")).toBe(true);
    expect(m.screenshots[0].file).toBe("home.png"); // owner's own entries are preserved
  });

  it("skips an app whose developer or bundle ID does not match, downloading nothing", async () => {
    listing.sellerName = "Someone Else Ltd";
    const [r] = await run();
    expect(r.ok).toBe(false);
    expect(r.detail).toMatch(/identity mismatch/);
    expect(existsSync(path.join(root, "assets/projects/myprime"))).toBe(false);
  });

  it("keeps a review while the file is unchanged and resets it when Apple serves a new image", async () => {
    await run();
    const m = manifest();
    m.screenshots[1].review = { value: "Reviewed", status: "unverified", note: "ok" };
    const all = JSON.parse(readFileSync(path.join(root, "src/content/assets.json"), "utf8"));
    all.projects.myprime = m;
    writeFileSync(path.join(root, "src/content/assets.json"), JSON.stringify(all));

    await run();
    expect(manifest().screenshots[1].review.value).toBe("Reviewed");

    shotColour = "#444444";
    await run();
    expect(manifest().screenshots[1].review.status).toBe("missing");
    shotColour = "#222222";
  });
});
