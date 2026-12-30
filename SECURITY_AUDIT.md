# Security audit — dependencies before the update

Date: 2026-12-30 · Base: `main` 7ab19b2 · Tool: `npm audit` (npm 11.9.0, Node 24.14.0)

## Totals

| Scope | Total | Critical | High | Moderate | Low |
|---|---|---|---|---|---|
| All dependencies | 33 | 3 | 15 | 12 | 3 |
| Production only (`--omit=dev`) | 10 | 3 | 4 | 3 | 0 |

The Phase 0 report quoted the production-only figure.

## Direct dependencies affected

| Package | Was | Severity | Issue | Patched version chosen |
|---|---|---|---|---|
| `next` | 16.2.6 | Critical | Remote code execution (image optimisation, `next/og`, `use cache`), SSRF, denial of service, cache poisoning | 16.5.3 (latest) |
| `maplibre-gl` | 5.24.0 | Critical | XSS sanitiser bypass (< 5.24.1) | 5.24.2 |
| `mapshaper` (dev) | 0.7.19 | Moderate | Through its own dependencies | 0.7.101 |
| `xlsx` (dev) | 0.18.5 | High | Prototype pollution, ReDoS | **none on npm** |

## Notable indirect packages

`cross-spawn` (critical), `sharp`, `postcss`, `nanoid`, `source-map-js`, `zod`, `lodash`, `js-yaml`, `adm-zip`, `tmp`, `@xmldom/xmldom`, `image-size`, `browserslist`, `brace-expansion` (high), and a set of moderate and low ESLint, Babel and CLI packages.

Whether any advisory was actually exploitable on the live site was not tested.
