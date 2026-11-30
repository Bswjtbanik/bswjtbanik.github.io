// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processAssets } from "../../scripts/assets.mjs";

/** Synthetic fixtures only: flat-colour images generated in a temp dir, never real app assets. */
const ok = { value: "ok", status: "verified" };
const no = { value: "[x]", status: "missing" };
let root: string;

async function png(file: string, width: number, height: number, exif = false) {
  mkdirSync(path.dirname(file), { recursive: true });
  let img = sharp({ create: { width, height, channels: 3, background: "#3d7bff" } }).png();
  if (exif) img = img.withExif({ IFD0: { Copyright: "fixture", Artist: "secret-person" } });
  await img.toFile(file);
}

function manifest(iconOk: boolean, homeOk: boolean) {
  const m = {
    projects: {
      demo: {
        source: no,
        icon: { file: "icon.png", permission: iconOk ? ok : no, review: iconOk ? ok : no },
        screenshots: [{ file: "home.png", kind: "home", caption: no, permission: homeOk ? ok : no, review: ok }],
      },
    },
  };
  mkdirSync(path.join(root, "src/content"), { recursive: true });
  writeFileSync(path.join(root, "src/content/assets.json"), JSON.stringify(m));
}
const ls = (...p: string[]) => (existsSync(path.join(root, ...p)) ? readdirSync(path.join(root, ...p)).sort() : []);
const quiet = { log: () => {} };

beforeEach(async () => {
  root = mkdtempSync(path.join(tmpdir(), "assets-"));
  await png(path.join(root, "assets/projects/demo/icon.png"), 1024, 1024);
  await png(path.join(root, "assets/projects/demo/home.png"), 1179, 2556, true);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("asset pipeline", () => {
  it("publishes only assets whose permission AND review are verified", async () => {
    manifest(true, false);
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo")).toEqual(["icon.512x512.avif", "icon.512x512.w192.avif", "icon.512x512.w192.webp", "icon.512x512.webp"]);
  });

  it("keeps unapproved assets in a preview-only folder that production builds delete", async () => {
    manifest(true, false);
    await processAssets({ root, mode: "preview", ...quiet });
    expect(ls("public/projects/demo/preview")).toEqual([
      "home.1179x2556.avif", "home.1179x2556.w480.avif", "home.1179x2556.w480.webp",
      "home.1179x2556.w960.avif", "home.1179x2556.w960.webp", "home.1179x2556.webp",
    ]);
    await processAssets({ root, mode: "production", ...quiet });
    expect(existsSync(path.join(root, "public/projects/demo/preview"))).toBe(false);
  });

  it("removes published files when permission is withdrawn", async () => {
    manifest(true, true);
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo")).toHaveLength(10);
    manifest(false, true);
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo").every((f) => f.startsWith("home."))).toBe(true);
  });

  it("keeps committed approved outputs when private originals are absent (CI)", async () => {
    manifest(true, true);
    await processAssets({ root, mode: "production", ...quiet });
    rmSync(path.join(root, "assets"), { recursive: true });
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo")).toHaveLength(10);
  });

  it("preserves aspect ratio, caps width and strips metadata", async () => {
    await png(path.join(root, "assets/projects/demo/home.png"), 2580, 5592, true);
    manifest(false, true);
    await processAssets({ root, mode: "production", ...quiet });
    const out = path.join(root, "public/projects/demo/home.1290x2796.webp");
    const meta = await sharp(out).metadata();
    expect([meta.width, meta.height]).toEqual([1290, 2796]);
    expect(meta.exif).toBeUndefined();
    const small = await sharp(path.join(root, "public/projects/demo/home.1290x2796.w480.webp")).metadata();
    expect([small.width, small.height]).toEqual([480, 1040]);
  });

  it("re-encodes when a size variant is missing, even if the full-size file is fresh", async () => {
    manifest(true, true);
    await processAssets({ root, mode: "production", ...quiet });
    rmSync(path.join(root, "public/projects/demo/home.1179x2556.w480.avif"));
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo")).toContain("home.1179x2556.w480.avif");
  });

  it("never publishes an excluded asset, even with both claims verified", async () => {
    manifest(true, true);
    const file = path.join(root, "src/content/assets.json");
    const { readFileSync } = await import("node:fs");
    const m = JSON.parse(readFileSync(file, "utf8"));
    m.projects.demo.screenshots[0].exclude = "personal-data";
    writeFileSync(file, JSON.stringify(m));
    await processAssets({ root, mode: "production", ...quiet });
    expect(ls("public/projects/demo").some((f) => f.startsWith("home."))).toBe(false);
  });

  it("approval script verifies claims but refuses excluded assets", async () => {
    manifest(false, false);
    const file = path.join(root, "src/content/assets.json");
    const { readFileSync } = await import("node:fs");
    const m = JSON.parse(readFileSync(file, "utf8"));
    m.projects.demo.screenshots[0].exclude = "personal-data";
    writeFileSync(file, JSON.stringify(m));
    const { approveAssets } = await import("../../scripts/approve-assets");
    const r = approveAssets({ root, slug: "demo", files: ["icon.png", "home.png"], date: "2026-11-30" });
    expect(r).toEqual({ done: ["icon.png"], refused: ["home.png (excluded: personal-data)"] });
    const after = JSON.parse(readFileSync(file, "utf8")).projects.demo;
    expect([after.icon.permission.status, after.icon.review.status]).toEqual(["verified", "verified"]);
    expect(after.screenshots[0].permission.status).toBe("missing");
  });

  it("writes a checklist of every expected asset", async () => {
    manifest(false, false);
    rmSync(path.join(root, "assets/projects/demo/icon.png"));
    await processAssets({ root, mode: "production", ...quiet });
    const { readFileSync } = await import("node:fs");
    const md = readFileSync(path.join(root, "assets/CHECKLIST.md"), "utf8");
    expect(md).toMatch(/\| demo \| icon \| `icon.png` \| — not provided .*\*\*missing\*\*/);
    expect(md).toMatch(/\| demo \| home \| `home.png` \| ✅ provided .*\*\*awaiting permission\*\*/);
  });
});
