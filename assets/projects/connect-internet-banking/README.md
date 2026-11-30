# connect-internet-banking — original assets (private)

Drop official originals here. Files in this folder are git-ignored and never exported.

| File | What |
|---|---|
| `icon.png` | Official App Store icon, square, unmodified (1024×1024 ideal) |
| `home.png` | Home screen screenshot, full device resolution, unedited |
| `feature-1.png`, `feature-2.png`, … | Feature screenshots — add each one to `src/content/assets.json` with a caption |

Before publishing, remove or avoid screens with customer data, account numbers, internal or staging
environments, credentials or confidential information. Then set `permission` and `review` to
`verified` in `src/content/assets.json` and run `pnpm assets`.
