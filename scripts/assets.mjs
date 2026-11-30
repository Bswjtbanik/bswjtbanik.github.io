#!/usr/bin/env node
/**
 * Project asset pipeline: official app icons and screenshots.
 *
 *   originals   assets/projects/<slug>/<file>            git-ignored, never exported
 *   manifest    src/content/assets.json                  permission, review, captions
 *   published   public/projects/<slug>/<name>.<w>x<h>[.w<n>].{avif,webp}  (full size + smaller variants)
 *                 only assets whose permission AND review are "verified"
 *   preview     public/projects/<slug>/preview/...       everything else; git-ignored and
 *                 deleted before every production build
 *
 *   node scripts/assets.mjs --mode production|preview [--root dir]
 *
 * Images are re-encoded (metadata stripped, never cropped or retouched): screenshots are capped at
 * 1290 px wide, icons at 512 px. Dimensions are encoded in file names so the site can reserve
 * space without layout shift. A checklist is written to assets/CHECKLIST.md.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const SCREEN_MAX_W = 1290;
const ICON_MAX = 512;
/** Smaller widths for srcset: devices on the page are ~200–300 CSS px wide. */
const VARIANTS = { screen: [480, 960], icon: [192] };

/** Both claims verified and no hard exclusion (e.g. visible personal data). */
export const isApproved = (entry) => !entry.exclude && entry.permission.status === "verified" && entry.review.status === "verified";
export const baseName = (file) => file.replace(/\.[^.]+$/, "");
const OUTPUT = /^(.+)\.(\d+)x(\d+)(?:\.w(\d+))?\.(avif|webp)$/;

async function encode(src, dir, base, maxW, variants) {
  const meta = await sharp(src).metadata();
  const width = Math.min(meta.width, maxW);
  const height = Math.round((meta.height * width) / meta.width);
  const stem = path.join(dir, `${base}.${width}x${height}`);
  const outputs = [width, ...variants.filter((v) => v < width)].map((w) => ({ w, out: w === width ? stem : `${stem}.w${w}` }));
  const fresh = (f) => existsSync(f) && statSync(f).mtimeMs >= statSync(src).mtimeMs;
  // Re-encode unless every expected output (all sizes, both formats) is present and newer than the original.
  if (!outputs.every(({ out }) => fresh(`${out}.webp`) && fresh(`${out}.avif`))) {
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (OUTPUT.exec(f)?.[1] === base) rmSync(path.join(dir, f));
    for (const { w, out } of outputs) {
      const img = () => sharp(src).rotate().resize({ width: w, withoutEnlargement: true });
      await img().webp({ quality: 90, effort: 5 }).toFile(`${out}.webp`);
      await img().avif({ quality: 68, effort: 5 }).toFile(`${out}.avif`);
    }
  }
  return { width, height };
}

/** Removes outputs in `dir` whose base name is not in `keep`. Returns removed file names. */
function prune(dir, keep) {
  if (!existsSync(dir)) return [];
  const removed = [];
  for (const f of readdirSync(dir)) {
    const m = OUTPUT.exec(f);
    if (m && !keep.has(m[1])) {
      rmSync(path.join(dir, f));
      removed.push(f);
    }
  }
  return removed;
}

export async function processAssets({ root = process.cwd(), mode = "production", log = console.log } = {}) {
  const manifest = JSON.parse(readFileSync(path.join(root, "src/content/assets.json"), "utf8"));
  const projects = manifest.projects;
  const rows = [];
  const report = { published: [], preview: [], missing: [], removed: [] };

  for (const [slug, p] of Object.entries(projects)) {
    const srcDir = path.join(root, "assets/projects", slug);
    const pubDir = path.join(root, "public/projects", slug);
    const prevDir = path.join(pubDir, "preview");
    const entries = [
      { ...p.icon, kind: "icon", max: ICON_MAX, variants: VARIANTS.icon },
      ...p.screenshots.map((s) => ({ ...s, max: SCREEN_MAX_W, variants: VARIANTS.screen })),
    ];
    const approvedNames = new Set(entries.filter(isApproved).map((e) => baseName(e.file)));
    const previewNames = new Set();

    for (const e of entries) {
      const src = path.join(srcDir, e.file);
      const approved = isApproved(e);
      const have = existsSync(src);
      const published = existsSync(pubDir) && readdirSync(pubDir).some((f) => OUTPUT.exec(f)?.[1] === baseName(e.file));
      let state;
      if (have && approved) {
        await encode(src, pubDir, baseName(e.file), e.max, e.variants);
        state = "published";
      } else if (!have && approved && published) {
        state = "published"; // e.g. CI: originals are private, approved outputs are committed
      } else if (have && mode === "preview") {
        await encode(src, prevDir, baseName(e.file), e.max, e.variants);
        previewNames.add(baseName(e.file));
        state = e.exclude ? `preview only — excluded (${e.exclude})` : "preview only";
      } else if (have && e.exclude) {
        state = `excluded (${e.exclude})`;
      } else if (have) {
        state = "awaiting permission";
      } else {
        state = "missing";
      }
      report[state === "published" ? "published" : state === "missing" ? "missing" : "preview"].push(`${slug}/${e.file}`);
      rows.push({ slug, kind: e.kind, file: e.file, have, permission: e.permission.status, review: e.review.status, note: e.review.note ?? "", state });
    }

    report.removed.push(...prune(pubDir, approvedNames).map((f) => `${slug}/${f}`));
    if (mode === "production") {
      if (existsSync(prevDir)) rmSync(prevDir, { recursive: true });
    } else {
      report.removed.push(...prune(prevDir, previewNames).map((f) => `${slug}/preview/${f}`));
    }
  }

  writeChecklist(root, manifest, rows);
  log(
    `assets (${mode}): ${report.published.length} published, ${report.preview.length} not published, ` +
      `${report.missing.length} missing${report.removed.length ? `, removed ${report.removed.length} stale` : ""}`,
  );
  return report;
}

function writeChecklist(root, manifest, rows) {
  const tick = (s) => (s === "verified" ? "✅ verified" : s === "unverified" ? "⏳ unverified" : "— missing");
  const lines = [
    "# Project asset checklist",
    "",
    "Generated by `scripts/assets.mjs` — do not edit by hand. Drop originals into `assets/projects/<slug>/`",
    "and record permission and review in `src/content/assets.json`. An asset is published only when",
    "both are verified; everything else stays out of the production export.",
    "",
    "| Project | Asset | File | Original | Permission | Privacy / authenticity review | Status | Review note |",
    "|---|---|---|---|---|---|---|---|",
    ...rows.map(
      (r) =>
        `| ${r.slug} | ${r.kind} | \`${r.file}\` | ${r.have ? "✅ provided" : "— not provided"} | ${tick(r.permission)} | ${tick(r.review)} | **${r.state}** | ${r.note.replace(/\|/g, "/")} |`,
    ),
    "",
    `Projects: ${Object.keys(manifest.projects).length}. Fallback: illustrative wireframes are shown wherever no published screenshot exists.`,
    "",
  ];
  mkdirSync(path.join(root, "assets"), { recursive: true });
  writeFileSync(path.join(root, "assets/CHECKLIST.md"), lines.join("\n"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
  const mode = opt("mode", process.env.NEXT_PUBLIC_CONTENT_PREVIEW === "1" ? "preview" : "production");
  await processAssets({ root: path.resolve(opt("root", ".")), mode });
}
