# bswjtbanik.github.io — Portfolio v2

Personal portfolio of Biswajit Banik. Next.js (App Router, static export), strict TypeScript,
Tailwind CSS v4, Motion, Lucide and MDX, deployed to GitHub Pages.

> **Status:** local implementation on `redesign/portfolio-v2`. Not deployed. Production builds
> render only content marked `verified` — until claims are confirmed, the production export is a
> near-empty shell by design. Use the dev server or a preview build to review everything.

## Requirements

Node 22+ and pnpm (`corepack enable`).

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server with all preview content (unverified claims badged) |
| `pnpm build` | Production static export to `out/` — verified content and approved assets only |
| `pnpm build:preview` | Static export *with* unverified content, for local review only |
| `pnpm serve` | Serves `out/` at http://127.0.0.1:3200 like GitHub Pages |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Quality gates |
| `pnpm test:export` | Leak check: fails if anything unverified is in `out/` (run after `pnpm build`) |
| `pnpm check` | All of the above, in order, plus the asset permission gate on the export |
| `pnpm assets -- --mode preview\|production` | Optimise app icons/screenshots and refresh `assets/CHECKLIST.md` (runs automatically before dev and builds) |
| `pnpm assets:fetch` | Collect official icons + App Store screenshots via Apple's Lookup API (identity-checked, preview only) |
| `pnpm assets:approve -- <slug> <file…>\|--all-store` | Record the owner's publication approval (refuses assets flagged `exclude`) |
| `pnpm assets:verify [-- --out out]` | Deployment gate: only approved, complete, non-excluded assets committed/exported |
| `pnpm screens -- [routes]` | Playwright screenshots to `.screenshots/` (`--themes dark,light --stops 0,1.5 --reduced`) |

## Deployment

GitHub Pages via GitHub Actions from `master` — see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the
workflow, launch commands and rollback.

## Site map

`/` cinematic home · `/work/` index · `/work/[slug]/` case studies · `/lab/` Engineering
Playground · `/writing/` and `/writing/[slug]/` articles (MDX) · custom 404 · `sitemap.xml` · `robots.txt`.

## Content policy

All facts and drafted copy live in `src/content/` with a provenance status:

- `verified` — confirmed for publication; the only status rendered in production
- `unverified` — working copy awaiting confirmation (dotted underline in preview)
- `missing` — bracketed development placeholder (dashed chip in preview)

`src/content/public.ts` is the only door from content to UI: server components serialise through it,
so client components (and therefore JS bundles) never receive unverified text or internal notes.
`tests/export.test.ts` enforces this on the built export.

App screens are original illustrative wireframes until authorised screenshots exist.
Engineering diagrams and code are original and never taken from employer or client code.

## App icons and screenshots

1. Drop official originals into `assets/projects/<slug>/` (`icon.png`, `home.png`, `feature-1.png`, …).
   This folder is git-ignored: originals never enter the repository or the export.
2. List each file in `src/content/assets.json` with a caption, and record `permission` (may it be
   published?) and `review` (checked for customer data, internal environments, credentials and
   confidential information; unmodified) as claims.
3. `pnpm dev` / `pnpm build:preview` show every provided asset, marked *permission pending*.
   `pnpm build` publishes an asset only when **both** claims are `verified`: it writes AVIF + WebP
   (full size plus 480/960 px variants, metadata stripped, never cropped) to `public/projects/<slug>/`,
   deletes all preview-only copies, and removes anything whose approval was withdrawn.
4. Commit the approved files in `public/projects/<slug>/` (CI builds from them). `assets/CHECKLIST.md`
   lists what is provided, approved or missing.

`pnpm assets:fetch` (`scripts/fetch-app-assets.ts`) collects each app's official icon (1024 px PNG)
and iPhone screenshots from Apple's public Lookup API. Every app is pinned by App Store ID, bundle ID,
developer and listing name; a mismatch is reported and nothing is downloaded. Provenance (listing URL,
developer, storefront, retrieval date, content hash) is recorded in `src/content/assets.json`, and
permission is always left `missing` — downloading a public asset does not grant the right to
republish it. A review survives a re-fetch only while the file is byte-identical. App Store
screenshots are the publisher's marketing images (own device frames, headlines), so they are tagged
`store` and shown unmodified in an "On the App Store" gallery — never inside the site's device frames.

Screenshots showing personal data (names, account/card numbers, balances, contact details) carry
`"exclude": "personal-data"` in the manifest: the pipeline, the public boundary and the approval
command all refuse them, whatever their claims say.

Without approved screenshots, a project keeps its illustrative wireframes; the two are never mixed
in one device gallery. Icons are shown only when an approved official icon exists.

To publish a claim, change its `status` to `"verified"` in `src/content/*.ts`.
