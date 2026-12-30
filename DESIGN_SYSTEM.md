# PRINTSHUBH design system (Phase 1: tokens and navigation)

The source of truth is `src/app/globals.css`. This file says how to use it. It adds no
second palette or component library.

## Brand colours

The website uses the Sage palette approved by the owner (Phase 2). The printed identity (logo
pack: emerald #0E3B2E, gold #C6A15B, ivory #F4EFE6) is unchanged, and the logo files keep it.

| Token | Value | Use |
|---|---|---|
| `forest` | #315B4B Sage Forest | header, mobile bottom bar, menu sheet, buttons |
| `forest-deep` | #26372F Charcoal Green | footer |
| `gold` | #C6A66B Champagne | lines, fills, icons; text only on charcoal |
| `gold-ink` | #6F5427 | gold text on light surfaces |
| `ivory` / `ivory-soft` / `ivory-bright` | #F5F0E7 / #FBF8F2 / #FAF7F1 | page / cards / home hero |
| `sand` | #DED5C7 | enquiry band, panel side card, dividers |
| `ink` / `ink-muted` | #26372F / #4D5A53 | text on light |

Champagne text fails contrast on ivory (2.0:1), sand (1.6:1) and sage (3.3:1): use `gold-ink` on
light surfaces and `ivory` or `brand-gold-light` on sage. Avoid large dark-green areas. WhatsApp
buttons keep their green.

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
