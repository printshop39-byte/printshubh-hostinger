# PRINTSHUBH design system (Phase 1: tokens and navigation)

The source of truth is `src/app/globals.css`. This file says how to use it. It adds no
second palette or component library.

## Brand colours

The existing colours are kept. The 3D brief listed slightly different values
(#0C3A2D / #C5A25D / #F4F0E8); they are visually the same, so the site's own stay.

| Token | Value | Use |
|---|---|---|
| `forest` / `forest-deep` | #0E3B2E / #0A2B21 | header, dark sections, panels |
| `gold` | #C6A15B | lines, fills, text on dark only |
| `gold-ink` | #7D5F24 | gold text on light surfaces |
| `ivory` / `ivory-soft` | #F4EFE6 / #FBF8F2 | page and card background |
| `ink` / `ink-muted` | #14201B / #4D5A53 | text on light |

## Type

- Headings: Geist Serif (`font-display`), weight 400 only. Never fake bold.
- Body: Geist, with Noto Sans Devanagari for Marathi text.
- Sizes: the fluid `text-*` scale in `@theme`.

## Layout, surfaces, motion

- Containers: `.container-wide`, `.container-content`, `.container-reading`.
- Sections: `.section-y`. Cards: `.card-surface`, radius `--radius-card`.
- Buttons: `.btn` with `.btn-primary`, `.btn-forest`, `.btn-secondary`, `.btn-on-dark`. Minimum height 44px.
- `--shadow-panel`: depth for floating panels.
- `--ease-luxury`: easing for panels and reveals. Always pair with `motion-reduce:`.

## Navigation

- `lg` (1024px) and up: Collections (panel), Wallpapers, About, Contact, search, WhatsApp.
- Below `lg`: full-height menu; Collections expands in place.
- The collections list comes from `src/lib/collections.ts`. Do not copy names into the header.
- The panel stays in the HTML while closed (`visibility: hidden`), so its links are crawlable.
- Escape and outside click close it. It closes on route change and when search opens.
- No cart or account icons until those features exist.

## Rules for later phases

- One WebGL canvas per page, loaded only when visible, with a static image fallback.
- Catalogue images are AI-assisted murals: label them, and fit them to a wall rather than tiling.
- Show no price, stock or specification the owner has not supplied.
