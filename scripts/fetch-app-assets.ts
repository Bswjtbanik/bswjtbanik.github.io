#!/usr/bin/env node
/**
 * Collects official app icons (and, optionally, App Store screenshots) for the portfolio's apps
 * from Apple's public iTunes Lookup API.
 *
 *   pnpm assets:fetch                  icons + iPhone screenshots for every app
 *   pnpm assets:fetch -- --only myprime --no-screenshots --dry-run
 *
 * Safety rules:
 *  - Each app is pinned by App Store ID, bundle ID, developer and listing name. Anything that does not
 *    match exactly is reported and skipped — never guessed.
 *  - Files go to the private, git-ignored assets/projects/<slug>/ folders. Downloading a public
 *    asset does not grant permission to republish it, so every collected asset is recorded in
 *    src/content/assets.json with permission "missing": it can appear in preview builds only.
 *  - Images are saved byte-for-byte as Apple serves them (native resolution PNG); nothing is edited.
 *
 * Runs with Node's built-in TypeScript support (Node ≥ 22.18).
 */
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

type Claim = { value: string; status: "verified" | "unverified" | "missing"; note?: string };
type Entry = { file: string; sha256?: string; permission: Claim; review: Claim; kind?: "home" | "feature" | "store"; caption?: Claim; exclude?: string };
type ProjectAssets = { store?: StoreRecord; source: Claim; icon: Entry; screenshots: Entry[] };
type StoreRecord = {
  id: number;
  url: string;
  name: string;
  developer: string;
  bundleId: string;
  storefront: string;
  version: string;
  retrieved: string;
  icon: { file: string; width: number; height: number } | null;
  screenshots: number;
};
type Listing = {
  trackId: number;
  trackName: string;
  sellerName: string;
  bundleId: string;
  trackViewUrl: string;
  version: string;
  artworkUrl512?: string;
  artworkUrl100?: string;
  screenshotUrls?: string[];
};

/** Pinned identities, verified 30 Nov 2026 against the US/MY/SG/GB storefronts. */
export const APPS: Record<string, { id: number; name: string; developer: string; bundleId: string }> = {
  gozayaan: { id: 1635126688, name: "GoZayaan", developer: "Go Zayaan PTE Limited", bundleId: "com.gozayaan.xyz" },
  hometown: { id: 6443832036, name: "Hometown - Remittance & More", developer: "Go Zayaan PTE Limited", bundleId: "com.gz.hometown" },
  "hometown-loan": { id: 6758653751, name: "Hometown Loan", developer: "GO HOMETOWN SDN. BHD.", bundleId: "com.hometown.loan" },
  myprime: { id: 1351821868, name: "MyPrime", developer: "Prime Bank Limited", bundleId: "bd.com.primebank.pib.primebank" },
  "connect-internet-banking": { id: 1513471000, name: "Connect Internet Banking", developer: "SHIMANTO BANK LIMITED", bundleId: "com.shimantobank.connect" },
  nblipower: { id: 1529330952, name: "NBL Apps", developer: "National Bank Limited", bundleId: "com.cibl.NBL-iPower" },
  "nrbc-planet": { id: 1473237220, name: "NRBC PLANET", developer: "NRB Commercial Bank Limited", bundleId: "com.nrbc.NRBC-PLANET" },
  "shahjalal-touchpay": { id: 6745006423, name: "ShahjalalTouchPay", developer: "Shahjalal Islami Bank Limited", bundleId: "com.sjbplc.shahjalaltouchpay" },
};

/** Bangladesh first; the public API returns nothing for "bd", so the others are fallbacks. */
const STOREFRONTS = ["bd", "my", "sg", "gb", "us"];
const LOOKUP = "https://itunes.apple.com/lookup";
const UA = "portfolio-asset-fetch/1.0";

/** Apple's image CDN serves at most the native size, so asking for a huge PNG yields the original. */
const native = (url: string) => url.replace(/\/[^/]+$/, "/9999x9999bb.png");

async function lookup(id: number): Promise<{ listing: Listing; storefront: string } | null> {
  for (const country of STOREFRONTS) {
    const res = await fetch(`${LOOKUP}?id=${id}&country=${country}&entity=software`, { headers: { "user-agent": UA } });
    if (!res.ok) continue;
    const data = (await res.json()) as { resultCount: number; results: Listing[] };
    const listing = data.results.find((r) => r.trackId === id);
    if (listing) return { listing, storefront: country };
  }
  return null;
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

/** PNG width/height from the IHDR chunk; null if the bytes are not a PNG. */
function pngSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const missing = (value: string, note?: string): Claim => ({ value, status: "missing", ...(note ? { note } : {}) });
const sha256 = (b: Buffer) => createHash("sha256").update(b).digest("hex");
/**
 * Existing permission/review/caption claims survive a re-fetch only while the file is byte-identical.
 * If Apple now serves a different image, everything about it must be reviewed again.
 */
const carry = (prev: Entry | undefined, hash: string) => (prev && prev.sha256 === hash ? prev : undefined);

export async function fetchAppAssets({
  root = process.cwd(),
  only,
  screenshots = true,
  dryRun = false,
  log = console.log,
}: { root?: string; only?: string[]; screenshots?: boolean; dryRun?: boolean; log?: (s: string) => void } = {}) {
  const manifestPath = path.join(root, "src/content/assets.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { projects: Record<string, ProjectAssets> };
  const today = new Date().toISOString().slice(0, 10);
  const report: { slug: string; ok: boolean; detail: string }[] = [];

  for (const [slug, pin] of Object.entries(APPS)) {
    if (only && !only.includes(slug)) continue;
    const found = await lookup(pin.id);
    if (!found) {
      report.push({ slug, ok: false, detail: `App Store ID ${pin.id} not found in ${STOREFRONTS.join("/")} — skipped` });
      continue;
    }
    const { listing: l, storefront } = found;
    const mismatches = [
      l.trackName !== pin.name && `name "${l.trackName}" ≠ "${pin.name}"`,
      l.sellerName !== pin.developer && `developer "${l.sellerName}" ≠ "${pin.developer}"`,
      l.bundleId !== pin.bundleId && `bundle "${l.bundleId}" ≠ "${pin.bundleId}"`,
    ].filter(Boolean);
    if (mismatches.length) {
      report.push({ slug, ok: false, detail: `identity mismatch (${mismatches.join("; ")}) — skipped, nothing downloaded` });
      continue;
    }

    const dir = path.join(root, "assets/projects", slug);
    const url = l.trackViewUrl.split("?")[0];
    const store: StoreRecord = {
      id: l.trackId,
      url,
      name: l.trackName,
      developer: l.sellerName,
      bundleId: l.bundleId,
      storefront,
      version: l.version,
      retrieved: today,
      icon: null,
      screenshots: 0,
    };

    // Icon: the listing's artwork at native resolution (1024×1024 PNG for current apps).
    const art = l.artworkUrl512 ?? l.artworkUrl100;
    let iconBytes: Buffer | null = null;
    if (art) {
      iconBytes = await download(native(art));
      const size = pngSize(iconBytes);
      if (!size || size.width !== size.height || size.width < 512) {
        report.push({ slug, ok: false, detail: `icon is not a square PNG ≥ 512 px (${size ? `${size.width}×${size.height}` : "not PNG"}) — skipped` });
        continue;
      }
      store.icon = { file: "icon.png", ...size };
    }

    // iPhone screenshots exactly as listed, in listing order.
    const shotBytes: Buffer[] = [];
    if (screenshots) for (const u of l.screenshotUrls ?? []) shotBytes.push(await download(native(u)));
    store.screenshots = shotBytes.length;

    if (!dryRun) {
      mkdirSync(dir, { recursive: true });
      if (iconBytes) writeFileSync(path.join(dir, "icon.png"), iconBytes);
      if (screenshots) {
        for (const f of readdirSync(dir)) if (/^appstore-\d+\.png$/.test(f)) rmSync(path.join(dir, f));
        shotBytes.forEach((b, i) => writeFileSync(path.join(dir, `appstore-${i + 1}.png`), b));
      }
      writeFileSync(
        path.join(dir, "appstore.json"),
        JSON.stringify({ ...store, artworkUrl: art, screenshotUrls: l.screenshotUrls ?? [] }, null, 2) + "\n",
      );

      // Manifest: record provenance; permission stays missing until Biswajit confirms republication.
      const p = manifest.projects[slug];
      const listingNote = `${url} (App Store ID ${l.trackId}, ${l.bundleId}, ${l.sellerName}), retrieved ${today}`;
      p.store = store;
      p.source = p.source.status === "verified" ? p.source : { value: `Apple App Store listing, retrieved ${today}`, status: "unverified", note: listingNote };
      if (iconBytes) {
        const hash = sha256(iconBytes);
        const prev = carry(p.icon, hash);
        p.icon = {
          file: "icon.png",
          sha256: hash,
          permission: prev?.permission ?? missing("[Permission to republish the official app icon]", "Public App Store artwork — downloading it does not grant permission to republish"),
          review: prev?.review ?? { value: "Official listing artwork, unmodified", status: "unverified", note: `Identity checked by script: ${listingNote}` },
        };
      }
      if (screenshots) {
        const own = p.screenshots.filter((s) => !/^appstore-\d+\.png$/.test(s.file));
        const previous = new Map(p.screenshots.map((s) => [s.file, s]));
        const fetched = shotBytes.map((b, i): Entry => {
          const file = `appstore-${i + 1}.png`;
          const hash = sha256(b);
          const prev = carry(previous.get(file), hash);
          return {
            file,
            sha256: hash,
            kind: "store",
            caption: prev?.caption ?? missing(`[Caption for App Store screenshot ${i + 1}]`),
            permission: prev?.permission ?? missing("[Permission to republish this App Store screenshot]", "Public App Store screenshot — downloading it does not grant permission to republish"),
            review: prev?.review ?? missing("[Checked: no personal, customer or internal data visible]", "Not reviewed yet"),
            ...(prev?.exclude ? { exclude: prev.exclude } : {}),
          };
        });
        p.screenshots = [...own, ...fetched];
      }
    }
    report.push({ slug, ok: true, detail: `${l.trackName} · ${l.sellerName} · ${l.bundleId} · id ${l.trackId} (${storefront}) · icon ${store.icon ? `${store.icon.width}×${store.icon.height}` : "none"} · ${store.screenshots} screenshots` });
  }

  if (!dryRun) writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  for (const r of report) log(`${r.ok ? "✓" : "✗"} ${r.slug}: ${r.detail}`);
  return report;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const onlyArg = args.includes("--only") ? args[args.indexOf("--only") + 1] : undefined;
  const report = await fetchAppAssets({
    only: onlyArg?.split(","),
    screenshots: !args.includes("--no-screenshots"),
    dryRun: args.includes("--dry-run"),
  });
  if (report.some((r) => !r.ok)) process.exitCode = 1;
}
