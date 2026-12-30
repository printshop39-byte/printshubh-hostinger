# Security update — test report

Date: 2026-12-30. Local production build on Windows. Supabase service variables were blanked, so no database reads or writes; the catalogue used the built-in sample.

## Results

| Test | Result |
|---|---|
| `npm ci` from the new lockfile (clean folder) | pass |
| `npm run build` | pass, 51 static pages, same route list |
| `tsc --noEmit` | pass |
| `eslint src scripts` | 0 errors, 1 warning (existed before) |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` | 1 high (`xlsx`) |
| 61 paths, before vs after: status, title, description, canonical, robots, JSON-LD, visible text, security headers, sitemap, robots.txt | identical |
| Same comparison, `/opengraph-image` | size 97 KB → 117 KB; image viewed and correct |
| Enquiry API: bad JSON 400, invalid 400, honeypot 200, no database 500, rate limit 429 | same as before |
| Image optimiser (`/_next/image`) | 200 |
| 12 pages × 320, 360, 390, 768, 1024, 1440 px | no horizontal overflow, broken images or captured script errors. `/nakasha-shodh` has no `h1` (existing; server HTML unchanged) |
| MapLibre map on `/nakasha-shodh` | loads; satellite tiles render |
| Menu, search dialog, Escape to close | work |
| Server action (password reset with an invalid address) | returns the validation message |
| `sharp`, `mapshaper`, `xlsx` in-memory smoke test | pass |
| `next dev` | starts; 4 pages return 200 |

The width test catches script errors only after each page has loaded, so it would not see every hydration warning.

## Remaining vulnerability

`xlsx` 0.18.5 (high). SheetJS no longer publishes fixes to npm. It is a dev dependency used only by three local scripts that read Excel files; it is not in the website bundle. Options: keep it and open only trusted files; install the vendor's patched build from their own site; or replace the library.

### `xlsx` mitigation

Checked: nothing under `src/` imports `xlsx`. It is read only by `scripts/build-lgd-local-names.mjs`, `scripts/build-lgd-official.mjs` and `scripts/inspect-lgd-cell.mjs`, which open local files chosen by the person running them. They do not download anything.

The code cannot verify where those Excel files came from, so this is a working rule:

- Run these scripts only on files downloaded directly from the official LGD source.
- Never run them on an Excel file received by email, WhatsApp or from a customer.
- Never add `xlsx` parsing to the website or an upload route without replacing the library first.

Follow-up (separate change): replace `xlsx` or move to the vendor's patched build.

## Not tested

- Admin screens behind login, wallpaper upload, GIS tool with a PDF overlay.
- Live Supabase data, Resend email.
- Data build scripts end to end (`build-lgd*`, `build-village-data`, wallpaper ingest).
- Vercel build and runtime: needs a preview deployment.
- Real phone.

## Things to watch

- Some new dev tools need Node 20.17 or later (`inquirer`) or 20.11 (`mapshaper`), while `engines` says `>=20.9.0`. Confirm Vercel uses Node 22 or 24.
- Next 16.5 rewrites `AGENTS.md` when `next dev` runs. It was restored. It can be turned off with `agentRules: false` in `next.config.ts` (not changed).
