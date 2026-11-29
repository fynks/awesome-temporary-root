# Social Card Metadata Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every page emit a valid, page-specific Open Graph tag set and X (Twitter) card, resolving the missing tags found in the three Ahrefs exports.

**Architecture:** A `transformHead` build hook in the VitePress config derives each page's canonical URL, title, and description from VitePress page data and injects all social tags from one place. A 1200×630 PNG generated from a brand SVG supplies the shared card image.

**Tech Stack:** VitePress 2.0.0-alpha.21, Bun 1.4.x, `rsvg-convert`

**Spec:** `docs/superpowers/specs/2026-11-29-og-twitter-cards-design.md`

## Global Constraints

- All project scripts run under Bun (`bun run build`, `bun run check`).
- Use `and`, not `&`, in headings, navigation, and prose.
- `docs/guide.md` is generated from `README.md`; never edit it manually.
- Do not hardcode listed device or module entry counts.
- Never self-assign `Maintainer Verified`; preserve exact kernel and build uncertainty.
- `cleanUrls: true`: page paths map as `index.md` → `/`, `devices/realme.md` → `/devices/realme`.
- Internal spec and plan files under `docs/superpowers` must stay out of the published site.
- All card URLs are absolute HTTPS URLs rooted at `https://awesome-temporary-root.pages.dev`.

## Review Focus

- Inner pages with their own frontmatter description must not inherit the homepage description; verify `og:description` on `/devices/realme.html` differs from `/index.html` and matches the page's own description.
- `og:url` for `index.html` must be exactly the hostname plus `/`, with no `/index` segment.
- Static `og:title` and `og:description` in `head` must be removed so no duplicate tags are emitted.
- The image must be a real 1200×630 PNG referenced by an absolute `og:image` and `twitter:image` URL.
- Pages without a frontmatter description, including `404.html`, must still receive the site description fallback and a full tag set.

---

### Task 1: Social card image

**Files:**
- Create: `docs/public/images/og-card.svg`
- Create: `docs/public/images/og-card.png`

**Interfaces:**
- Produces: absolute image path `/images/og-card.png`, used by Task 2 in `og:image`, `twitter:image`, and `twitter:image:alt`.

- [ ] **Step 1: Write the failing verification**

Run: `test -f docs/public/images/og-card.png && file docs/public/images/og-card.png | grep -q '1200 x 630'`
Expected: FAIL, the file does not exist.

- [ ] **Step 2: Create the SVG source**

Create `docs/public/images/og-card.svg` with `viewBox="0 0 1200 630"`, a dark `#0b0f19` background, the ghost emblem from `docs/public/images/ghost-light.svg` recolored to the `#0f766e` brand teal, the text `Awesome Temporary Root`, and a tagline taken from `site.description`. Keep text within a safe central area, use only system font families, and avoid `&` in the SVG text.

- [ ] **Step 3: Rasterize and verify the PNG**

Run: `rsvg-convert -w 1200 -h 630 -o docs/public/images/og-card.png docs/public/images/og-card.svg && file docs/public/images/og-card.png`
Expected: a PNG image, 1200 x 630.

- [ ] **Step 4: Commit**

```bash
git add docs/public/images/og-card.svg docs/public/images/og-card.png
git commit -m "feat: add social share card image"
```

### Task 2: Per-page social metadata

**Files:**
- Modify: `docs/.vitepress/config.ts`

**Interfaces:**
- Consumes: `/images/og-card.png` absolute path from Task 1.
- Produces: `transformHead` hook emitting `HeadConfig[]` for `og:type`, `og:site_name`, `og:url`, `og:title`, `og:description`, `og:image`, `og:image:alt`, `og:image:width`, `og:image:height`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.

- [ ] **Step 1: Write the failing verification**

Run: `bun run build && for f in dist/index.html dist/devices/realme.html dist/404.html; do for t in og:image og:url twitter:card twitter:image; do grep -q \"$t\" \"$f\" || exit 1; done; done`
Expected: FAIL on `og:image`, because only `og:title` and `og:description` are emitted today.

- [ ] **Step 2: Wire the build hook**

In `docs/.vitepress/config.ts`: import `type HeadConfig` from `vitepress`; remove the two static `og:*` entries from the `head` array; add a `transformHead(ctx)` property alongside `head` that returns a `HeadConfig[]`. Derive the canonical URL from `ctx.page` by stripping a trailing `.html` or `.md`, mapping `index` and trailing `/index` to the empty path, and prefixing `site.hostname`. Add `srcExclude: ['superpowers/**']` so internal planning docs are not published. Use `ctx.title` for both title tags, `ctx.description || site.description` for both description tags, and the Task 1 image path for both image tags. Set `og:type` to `website`, `og:site_name` to `site.title`, card dimensions to `1200` and `630`, and `twitter:card` to `summary_large_image`.

- [ ] **Step 3: Verify build output**

Run: `bun run build && grep -oE '<meta (property|name)=\"(og:[^"]+|twitter:[^"]+)\" content=\"[^"]*\">' dist/index.html | sort && echo '--- realme ---' && grep -oE '<meta (property|name)=\"(og:[^"]+|twitter:[^"]+)\" content=\"[^"]*\">' dist/devices/realme.html | sort`
Expected: exactly one of each tag per page; homepage `og:url` is `https://awesome-temporary-root.pages.dev/`; the realme page has its own `og:url`, `og:title`, and `og:description`; both pages use the absolute PNG URL.

- [ ] **Step 4: Verify types, fallback, and no duplicates**

Run: `bun run check && grep -c 'og:title' dist/index.html && grep -c 'og:title' dist/404.html && grep -o 'og:description' dist/404.html | head -1`
Expected: type check passes, each count is `1`, and the 404 page has a description tag.

- [ ] **Step 5: Commit**

```bash
git add docs/.vitepress/config.ts
git commit -m "feat: emit per-page Open Graph and Twitter card tags"
```
