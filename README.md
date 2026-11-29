# bswjtbanik.github.io — Portfolio v2

Personal portfolio of Biswajit Banik. Next.js (App Router, static export), strict TypeScript,
Tailwind CSS v4, Motion and Lucide, deployed to GitHub Pages.

> **Status:** visual-direction gate. `/prototypes/*` holds three design concepts, compiled
> only in development and preview builds. Nothing is deployed from this branch yet.

## Requirements

Node 22+ and pnpm (`corepack enable`).

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server with prototypes and all preview content |
| `pnpm build` | Production static export to `out/` — verified content only, no prototypes |
| `pnpm build:preview` | Static export *with* prototypes and unverified content, for local review |
| `pnpm serve` | Serves `out/` at http://127.0.0.1:3200 like GitHub Pages |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Quality gates (also run in CI) |
| `pnpm screens -- [routes]` | Playwright screenshots to `.screenshots/` (`--themes dark,light --stops 0,1.5 --reduced`) |

## Content policy

All facts live in `src/content/` with a provenance status:

- `verified` — confirmed for publication; the only status rendered in production
- `unverified` — working copy awaiting confirmation (dotted underline in preview)
- `missing` — development placeholder (dashed chip in preview)

App screens are original illustrative wireframes until authorised public screenshots exist.
Engineering examples are original and never taken from employer or client code.
