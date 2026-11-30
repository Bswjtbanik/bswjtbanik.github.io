// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { verifyAssets } from "../../scripts/verify-assets.mjs";

const ok = { value: "ok", status: "verified" };
const no = { value: "[x]", status: "missing" };
let root: string;
const touch = (rel: string) => {
  mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  writeFileSync(path.join(root, rel), "");
};
const manifest = (icon: object, shot: object) => {
  mkdirSync(path.join(root, "src/content"), { recursive: true });
  writeFileSync(
    path.join(root, "src/content/assets.json"),
    JSON.stringify({ projects: { demo: { source: no, icon: { file: "icon.png", ...icon }, screenshots: [{ file: "home.png", kind: "home", caption: no, ...shot }] } } }),
  );
};
const run = (out?: string) => verifyAssets({ root, out, git: false });
const iconFiles = ["icon.512x512.avif", "icon.512x512.webp", "icon.512x512.w192.avif", "icon.512x512.w192.webp"].map((f) => `public/projects/demo/${f}`);

beforeEach(() => (root = mkdtempSync(path.join(tmpdir(), "verify-"))));
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("assets:verify", () => {
  it("passes with nothing approved and nothing committed", () => {
    manifest({ permission: no, review: no }, { permission: no, review: no });
    expect(run().errors).toEqual([]);
  });

  it("passes when an approved asset has its complete set of outputs", () => {
    manifest({ permission: ok, review: ok }, { permission: no, review: no });
    iconFiles.forEach(touch);
    expect(run()).toEqual({ approved: ["demo/icon"], errors: [] });
  });

  it("fails on an approved asset whose outputs were not committed (would silently vanish in CI)", () => {
    manifest({ permission: ok, review: ok }, { permission: no, review: no });
    expect(run().errors[0]).toMatch(/approved asset has no committed output: demo\/icon/);
    touch(iconFiles[0]);
    expect(run().errors[0]).toMatch(/incomplete outputs for demo\/icon/);
  });

  it("fails on unapproved files, excluded files and preview copies in public/", () => {
    manifest({ permission: no, review: no }, { permission: ok, review: ok, exclude: "personal-data" });
    touch("public/projects/demo/home.1179x2556.webp");
    touch("public/projects/demo/preview/icon.512x512.webp");
    const errors = run().errors.join("\n");
    expect(errors).toMatch(/unapproved or unknown file in public\/projects: demo\/home/);
    expect(errors).toMatch(/preview copy in public/);
  });

  it("fails when the export ships a file that is not approved", () => {
    manifest({ permission: no, review: no }, { permission: no, review: no });
    touch("out/projects/demo/icon.512x512.webp");
    expect(run("out").errors[0]).toMatch(/export ships an unapproved file/);
  });
});
