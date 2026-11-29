# Social card metadata design

Date: 2026-11-29

## Intent and why

Ahrefs exports in the repo root (`*_meta_*.csv`, `*_open_*.csv`, `*_x-(t_*.csv`) audit
`https://awesome-temporary-root.pages.dev`. They show meta descriptions are fine, but
`Is valid Open Graph` is `false` on every crawled page and every X (Twitter) card
attribute/value is empty. The live HTML confirms only global `og:title` and
`og:description` are emitted. The fix belongs in the site, not in the generated reports.

## Goals

- Every page emits a complete, valid Open Graph tag set and a valid X (Twitter) card.
- `og:url`, title, and description reflect each individual page, not the homepage.
- One place to maintain; new pages inherit the tags automatically.

## Non-goals and anti-goals

- No per-page copy rewrites; existing page titles and descriptions are reused.
- No changes to the CSV exports — they are generated artifacts.
- No new runtime dependency.

## Constraints

- VitePress 2.0.0-alpha.21; `head` is `HeadConfig[]` only, but `transformHead` build hook
  is available and receives `page`, `title`, and `description`.
- `cleanUrls: true`, so output paths (`index.html`, `devices/realme.html`) must be mapped
  to `/` and `/devices/realme`.
- Only SVG images exist today; social scrapers need a raster image, so a PNG must be added.

## Approaches

- **A — static global `head` tags:** smallest edit, but all inner pages would share the
  homepage URL/title/description. Rejected.
- **B — frontmatter `head` on each page:** correct per-page values but 18 file edits and
  drift when pages are added. Rejected.
- **C — `transformHead` in `config.ts`:** one place, derives per-page values from VitePress
  page data. **Selected.**

## Design

1. In `docs/.vitepress/config.ts`, remove the static `og:title` and `og:description` from
   `head` and add `transformHead`. For each page emit: `og:type`, `og:site_name`, `og:url`,
   `og:title`, `og:description`, `og:image`, `og:image:alt`, `og:image:width`,
   `og:image:height`, `twitter:card` (`summary_large_image`), `twitter:title`,
   `twitter:description`, `twitter:image`, `twitter:image:alt`. Derive `og:url` from the
   output page path.
2. Add `docs/public/images/og-card.svg` (1200×630, ghost emblem, title, tagline, existing
   `#0f766e` / `#0f172a` brand colors) and rasterize it to `og-card.png` with
   `rsvg-convert`. Keep the SVG as the editable source.
3. Rebuild and inspect generated HTML for `/` and one inner page: tags present, per-page
   values correct, no duplicate `og:*` tags, image URL absolute and reachable.
