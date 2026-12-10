# OverSight Management × Trellis (exploration)

An alternative build of the Danish OverSight Management landing page, made with the Trellis website workflow so it can be compared with the production site.

- **Preview:** https://enajfs.github.io/oversight-trellis-exploration/
- **Production (unchanged):** https://enajfs.github.io/oversight-management/ (repo `enajfs/oversight-management`)

This project shares no files, hosting or deploy settings with production.

## How it was built (Trellis Operations Manual, BUILD SOP)

| Phase | What was done |
|---|---|
| Plan | Sitemap = the production page's sections, in the same order. Tech choice: custom static (Trellis standard for landing pages), no CMS. |
| Design | Production sections mapped to the Trellis section pattern. OverSight brand applied: navy #101B30, teal #0E9488, light teal #8CE9DC, Inter, official logo. |
| Build | Trellis file convention: `index.html` + `styles.css` + `script.js` + `img/`. CSS tokens in `:root`, `section-title`/`section-sub`, `.btn` variants, 980/720 breakpoints, header over the hero that turns solid on scroll, floating mobile CTA. |
| Content | All copy and illustrations come directly from the production page. Nothing was rewritten. |
| QA & launch | Trellis QA checklist run on desktop, laptop, tablet and mobile, locally and on the live URL. |
| Handoff | This README. |

## Editing

- **Text:** edit `index.html` directly. Each section is a `<section class="…" id="…">` block with a comment above it.
- **Colours, fonts, spacing:** the tokens at the top of `styles.css` (`:root`).
- **Booking and product links:** `LINKS` at the top of `script.js`.
- **Add, remove or move a section:** move its `<section>` block. Its styles live under the matching `/* section */` comment in `styles.css`.

## Logo

The header, footer, app panel and share image use the **Pass 4 wordmark** from the wordmark exploration (`img/oversight-logo-wordmark-p4.svg`): the official symbol, unchanged, with the new "OverSight" lettering, "Over" in cream and "Sight" in teal on navy. Production still uses the current official logo.

## 3D motion

- **Hero:** a 3D orbit drawn in SVG by `script.js` (`hero3D`). The six owners circle a tilted plane once a minute, and the leader floats above with lines down to each owner. On desktop the view tilts slightly with the mouse. It pauses off screen, and stays still with reduced motion. The flat SVG in the HTML is the fallback when JavaScript doesn't run.
- **Figures** (`.r3d`) stand up into place in 3D as they scroll in.
- **Cards** (`.tilt`) tilt up to 5° under a desktop pointer.

## Deviations from Trellis defaults (and why)

- **Inter is self-hosted** (`fonts/`) instead of loaded from Google Fonts, for EU/GDPR.
- **Scroll reveals:** Trellis sites normally use a single "motion moment", the hero load. The production site's scroll reveals and the replaying diagram were kept, because the brief asks to preserve its interactions.
- **Header:** transparent only at the very top, not across the whole hero, so text never scrolls behind the logo on phones.
- **`noindex`:** set because this is a temporary exploration.
