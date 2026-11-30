#!/usr/bin/env node
/**
 * Records Biswajit's publication approval for project assets (permission + review → verified).
 *
 *   pnpm assets:approve -- gozayaan icon.png appstore-1.png appstore-2.png
 *   pnpm assets:approve -- gozayaan --all-store      every App Store screenshot not excluded
 *
 * Run it only on Biswajit's explicit instruction. Entries flagged `exclude` (e.g. personal data)
 * are refused. Then `pnpm build` publishes the approved files; commit public/projects/<slug>/.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

type Claim = { value: string; status: string; note?: string };
type Entry = { file: string; kind?: string; permission: Claim; review: Claim; exclude?: string };
type Manifest = { projects: Record<string, { icon: Entry; screenshots: Entry[] }> };

export function approveAssets({ root = process.cwd(), slug, files, allStore = false, date = new Date().toISOString().slice(0, 10) }: { root?: string; slug: string; files: string[]; allStore?: boolean; date?: string }) {
  const file = path.join(root, "src/content/assets.json");
  const manifest = JSON.parse(readFileSync(file, "utf8")) as Manifest;
  const project = manifest.projects[slug];
  if (!project) throw new Error(`Unknown project "${slug}"`);
  const entries = [project.icon, ...project.screenshots];
  const wanted = allStore ? project.screenshots.filter((s) => s.kind === "store" && !s.exclude).map((s) => s.file) : files;
  const done: string[] = [];
  const refused: string[] = [];
  for (const name of wanted) {
    const e = entries.find((x) => x.file === name);
    if (!e) throw new Error(`${slug} has no asset "${name}"`);
    if (e.exclude) {
      refused.push(`${name} (excluded: ${e.exclude})`);
      continue;
    }
    const note = `Approved for publication by Biswajit, ${date}`;
    e.permission = { value: "Permission confirmed", status: "verified", note };
    e.review = { value: e.review.status === "missing" ? "Reviewed" : e.review.value, status: "verified", note: e.review.note ? `${e.review.note} — ${note}` : note };
    done.push(name);
  }
  writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
  return { done, refused };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [slug, ...rest] = process.argv.slice(2).filter((a) => a !== "--");
  if (!slug) throw new Error("usage: pnpm assets:approve -- <slug> <file…> | --all-store");
  const { done, refused } = approveAssets({ slug, files: rest.filter((a) => !a.startsWith("--")), allStore: rest.includes("--all-store") });
  console.log(`approved: ${done.join(", ") || "none"}`);
  if (refused.length) console.log(`refused: ${refused.join(", ")}`);
}
