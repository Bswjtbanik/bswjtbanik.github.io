#!/usr/bin/env node
/**
 * Deployment gate for project assets (`pnpm assets:verify`). Fails when:
 *  - public/projects/ holds any image that is not an output of an approved, non-excluded manifest entry
 *  - public/projects/ holds a preview/ folder (unapproved copies)
 *  - an approved entry is missing any of its committed outputs (full size + variants, AVIF + WebP)
 *  - git tracks anything in assets/projects/ other than the per-project README.md (originals are private)
 *  - (with --out) the static export's projects/ folder differs from the approved set
 *
 * Approved assets reach the deploy environment as committed, optimised files in public/projects/<slug>/,
 * produced locally by `pnpm assets --mode production` after `pnpm assets:approve`. CI never downloads
 * or processes originals.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isApproved } from "./assets.mjs";

const OUTPUT = /^(.+)\.(\d+)x(\d+)(?:\.w(\d+))?\.(avif|webp)$/;
const VARIANTS = { icon: [192], screen: [480, 960] };

const walk = (dir) =>
  existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(path.join(dir, f)).isDirectory() ? walk(path.join(dir, f)) : [path.join(dir, f)])) : [];

/** @param {{ root?: string; out?: string; git?: boolean }} [options] */
export function verifyAssets({ root = process.cwd(), out = undefined, git = true } = {}) {
  const errors = [];
  const manifest = JSON.parse(readFileSync(path.join(root, "src/content/assets.json"), "utf8"));
  const approved = new Map(); // "slug/base" -> kind
  for (const [slug, p] of Object.entries(manifest.projects)) {
    for (const e of [{ ...p.icon, kind: "icon" }, ...p.screenshots]) {
      if (isApproved(e)) approved.set(`${slug}/${e.file.replace(/\.[^.]+$/, "")}`, e.kind === "icon" ? "icon" : "screen");
    }
  }

  // 1–2. Only approved outputs in public/projects, never preview copies.
  const pub = path.join(root, "public/projects");
  const present = new Map(); // "slug/base" -> Set of "w|full.ext"
  for (const file of walk(pub)) {
    const rel = path.relative(pub, file).split(path.sep).join("/");
    if (rel.endsWith("/.gitkeep")) continue;
    if (rel.split("/").includes("preview")) {
      errors.push(`preview copy in public/: ${rel} (run \`pnpm assets --mode production\`)`);
      continue;
    }
    const [slug, name, extra] = rel.split("/");
    const m = OUTPUT.exec(name ?? "");
    if (extra !== undefined || !m || !approved.has(`${slug}/${m[1]}`)) {
      errors.push(`unapproved or unknown file in public/projects: ${rel}`);
      continue;
    }
    const key = `${slug}/${m[1]}`;
    if (!present.has(key)) present.set(key, { dims: `${m[2]}x${m[3]}`, files: new Set() });
    present.get(key).files.add(`${m[4] ?? "full"}.${m[5]}`);
  }

  // 3. Every approved asset is complete.
  for (const [key, kind] of approved) {
    const got = present.get(key);
    if (!got) {
      errors.push(`approved asset has no committed output: ${key} (run \`pnpm assets --mode production\` locally and commit public/projects/)`);
      continue;
    }
    const width = Number(got.dims.split("x")[0]);
    const expected = ["full", ...VARIANTS[kind].filter((v) => v < width).map(String)].flatMap((w) => [`${w}.avif`, `${w}.webp`]);
    const lacking = expected.filter((f) => !got.files.has(f));
    if (lacking.length) errors.push(`incomplete outputs for ${key}: missing ${lacking.join(", ")}`);
  }

  // 4. Private originals never tracked.
  if (git) {
    const tracked = execFileSync("git", ["ls-files", "assets/projects"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
    for (const f of tracked) if (!/^assets\/projects\/[^/]+\/README\.md$/.test(f)) errors.push(`private original tracked by git: ${f}`);
  }

  // 5. The export ships exactly the approved files.
  if (out) {
    const shipped = walk(path.join(root, out, "projects"))
      .map((f) => path.relative(path.join(root, out, "projects"), f).split(path.sep).join("/"))
      .filter((f) => !f.endsWith("/.gitkeep"));
    for (const f of shipped) {
      const [slug, name] = f.split("/");
      const m = OUTPUT.exec(name ?? "");
      if (!m || !approved.has(`${slug}/${m[1]}`) || f.split("/").length !== 2) errors.push(`export ships an unapproved file: ${out}/projects/${f}`);
    }
  }

  return { approved: [...approved.keys()], errors };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : undefined;
  const { approved, errors } = verifyAssets({ out });
  console.log(`assets:verify — ${approved.length} approved asset(s)${approved.length ? `: ${approved.join(", ")}` : ""}`);
  if (errors.length) {
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }
  console.log("  ✓ only approved, complete assets are committed and exported; no private originals tracked");
}
