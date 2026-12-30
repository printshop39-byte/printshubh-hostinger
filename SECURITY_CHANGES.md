# Security update — what changed

Branch `fix/security-dependency-update` from `main` 7ab19b2. Not committed.

## Files

Only `package.json` and `package-lock.json`. No source code or configuration changed.

| Package | From | To | Note |
|---|---|---|---|
| `next` | 16.2.6 | 16.5.3 | exact pin kept |
| `eslint-config-next` | 16.2.6 | 16.5.3 | matches Next |
| `react`, `react-dom` | 19.2.4 | 19.2.9 | 19.3 not taken: `@react-three/fiber` 9.6.1 requires `<19.3` |
| `maplibre-gl` | ^5.24.0 | ^5.24.2 | 6.x not taken (major) |

`npm audit fix` (without `--force`) updated other packages inside the lockfile: 48 added, 39 removed, 114 changed in total, including the updates above.

## Indirect major-version moves

No direct dependency changed major version. Some indirect ones did:

- `sharp` 0.34.5 → 0.35.6 (image processing, required by Next 16.5.3)
- Data-script tools under `mapshaper`: `better-sqlite3` 9 → 12, `inquirer` 8 → 14, `adm-zip`, `flatbush`, `image-size` and small CLI helpers
- `minimatch` under ESLint

## Not done

- No `--force` fix.
- `xlsx` left as is.
- No production setting, environment variable, database, 3D or ecommerce change.
