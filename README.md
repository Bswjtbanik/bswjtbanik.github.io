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
| `pnpm build` | Production static export to `out/` — verified content only |
| `pnpm build:preview` | Static export *with* unverified content, for local review only |
| `pnpm serve` | Serves `out/` at http://127.0.0.1:3200 like GitHub Pages |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Quality gates |
| `pnpm test:export` | Leak check: fails if anything unverified is in `out/` (run after `pnpm build`) |
| `pnpm check` | All of the above, in order |
| `pnpm screens -- [routes]` | Playwright screenshots to `.screenshots/` (`--themes dark,light --stops 0,1.5 --reduced`) |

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

App screens are original illustrative wireframes until authorised public screenshots exist.
Engineering diagrams and code are original and never taken from employer or client code.

To publish a claim, change its `status` to `"verified"` in `src/content/*.ts`.
