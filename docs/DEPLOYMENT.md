# Deployment — https://bswjtbanik.github.io

Portfolio v2 is a static Next.js export deployed by GitHub Actions (`.github/workflows/deploy.yml`)
from `master`. Nothing deploys from `redesign/portfolio-v2`; CI (`ci.yml`) only checks it.

## What the deploy workflow does

1. `pnpm install --frozen-lockfile` — exact dependency tree from `pnpm-lock.yaml`
2. `pnpm lint`, `pnpm typecheck`, `pnpm test`
3. `pnpm assets:verify` — only approved, complete, non-excluded asset files are committed in
   `public/projects/`; no `preview/` copies; git tracks no private originals
4. `pnpm build` — production export to `out/` (verified content only)
5. `pnpm test:export` — fails if any unverified claim, internal note or draft text reached `out/`
6. `pnpm assets:verify --out out` — the export ships exactly the approved asset files
7. Guard against deploying a preview build
8. Upload `out/` as the Pages artifact → `deploy-pages` (permissions `pages: write`, `id-token: write`;
   concurrency group `pages`, never cancelled mid-deploy)

## Launch (one time)

Run from the repository root. Nothing below has been executed yet.

```sh
# 0. Final local check (lint, typecheck, tests, production build, leak scan, asset gate)
export PATH=/opt/homebrew/opt/node@22/bin:$PATH
pnpm install --frozen-lockfile && pnpm check

# 1. Preserve the current live site so it can be restored exactly
git tag legacy-site-2026-11 master
git push origin legacy-site-2026-11

# 2. Publish the branch and open the pull request (CI runs on it)
git push -u origin redesign/portfolio-v2
gh pr create --base master --head redesign/portfolio-v2 --title "Portfolio v2" --body "Next.js static portfolio; deploys via GitHub Actions."
gh pr checks --watch

# 3. Switch Pages to GitHub Actions BEFORE merging
#    (otherwise branch-based Pages would try to publish the raw Next.js sources on merge).
#    The current site keeps serving until the first Actions deployment replaces it.
gh api -X PUT repos/Bswjtbanik/bswjtbanik.github.io/pages -f build_type=workflow
#    or: GitHub → Settings → Pages → Build and deployment → Source: "GitHub Actions"

# 4. Merge (merge commit keeps the full history) — this triggers the deploy workflow
gh pr merge --merge
gh run watch "$(gh run list --workflow deploy.yml --limit 1 --json databaseId -q '.[0].databaseId')"

# 5. Verify
curl -sI https://bswjtbanik.github.io/ | head -1
open https://bswjtbanik.github.io/
```

## Rollback

| Situation | Action |
|---|---|
| A later content change broke the site | `git revert <bad-commit> && git push origin master` — the workflow redeploys the previous state. |
| Redeploy an earlier good build without touching git | GitHub → Actions → *Deploy to GitHub Pages* → pick the last good run → **Re-run all jobs** (or `gh run rerun <run-id>`). It rebuilds and redeploys that run's commit. |
| Restore the pre-v2 site entirely | `git revert -m 1 <v2-merge-commit> && git push origin master`, then Settings → Pages → Source: **Deploy from a branch** → `master` / root (or `gh api -X PUT repos/Bswjtbanik/bswjtbanik.github.io/pages -f build_type=legacy -f "source[branch]=master" -f "source[path]=/"`). The revert removes the deploy workflow, so branch-based Pages serves the restored legacy files. The `legacy-site-2026-11` tag holds the exact previous site. |

## Holding page (site offline)

GitHub does not allow unpublishing Pages for a `username.github.io` repository, so "offline" means
serving the minimal page in `holding/` (name, title, contact links; `noindex`).

```sh
gh workflow disable deploy.yml --repo Bswjtbanik/bswjtbanik.github.io   # stop portfolio deploys
gh workflow run holding-page.yml --repo Bswjtbanik/bswjtbanik.github.io # show the holding page
```

Bring the portfolio back:

```sh
gh workflow enable deploy.yml --repo Bswjtbanik/bswjtbanik.github.io
gh workflow run deploy.yml --repo Bswjtbanik/bswjtbanik.github.io
```

## Publishing app icons and screenshots

Downloaded App Store assets live in the git-ignored `assets/projects/<slug>/` and are never uploaded.
To publish any of them, on the owner's explicit decision:

```sh
pnpm assets:fetch                                   # re-collect originals (identity-checked); optional
pnpm assets:approve -- gozayaan icon.png --all-store # records permission + review as verified
pnpm assets --mode production                       # writes optimised AVIF/WebP to public/projects/<slug>/
pnpm check                                          # includes assets:verify
git add src/content/assets.json public/projects && git commit -m "content: publish approved GoZayaan assets"
```

CI deploys only what is committed in `public/projects/`, so the process is reproducible and an
unapproved, excluded (`personal-data`) or private file can never reach the site: `assets:verify` fails
the build if one appears, or if an approved asset's files were not committed.
