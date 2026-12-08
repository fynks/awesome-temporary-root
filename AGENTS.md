# AGENTS.md

## Overview

VitePress 2 documentation site and GitHub reference for temporary Android root on locked bootloaders (Bun `1.4.5`, Node `26`).

## Source of Truth

- `README.md`: Canonical guide source (includes tools, quick start, FAQ, and links to subpages).
- `docs/guide.md`: Generated from `README.md` by `scripts/sync-readme.ts` (do not edit manually; content inside `<!-- web-app-link:start -->` ... `<!-- web-app-link:end -->` is stripped).
- `docs/devices/*.md`: Uncollapsed brand device tables and status definitions.
- `docs/modules/index.md`: Uncollapsed module and app compatibility tables.
- `docs/index.md` and `docs/.vitepress/`: Home page, navigation, PWA, and `llms.txt` config. The device and module explorers derive their indexes at build time from the Markdown tables; do not maintain a separate database. Table parsing lives in `docs/.vitepress/data/markdown-table.ts` (escaped pipes, code spans, header validation, HTML sanitization); search and filter logic lives in `docs/.vitepress/theme/filters.ts`.
- PWA icons: `scripts/generate-icons.py` (Pillow) renders all raster assets in `docs/public/` from the ghost geometry in `docs/public/images/ghost-light.svg`. Re-run it after changing the brand mark; `docs/public/offline.html` is the offline fallback page.
- `docs/vulnerabilities.md`: Concise methods and research evidence, linked from the canonical guide.

## Commands

- `bun run sync:readme`: Sync `README.md` to `docs/guide.md`.
- `bun run dev`: Sync guide and start VitePress dev server.
- `bun run check`: Sync guide and type-check every `.ts` and `.vue` file with TypeScript 7.1 and `@vue/content-mapper`. The mapper starts a Node process, so Node from `.nvmrc` must be available.
- `bun run build`: Sync guide and build static site into `dist/`.
- `bun run test:indexes`: Check index coverage and search filters against the Markdown source tables.
- `bun run test:build`: After building, check home preloads, server-rendered explorers, and offline precache entries.
- All scripts are TypeScript and run under Bun, including the VitePress CLI and the sync script.
- `.github/workflows/ci.yml` installs Node from `.nvmrc` in the check job for the TypeScript content mapper.

## CI and deployment

- `.github/workflows/ci.yml` runs the type check and index tests in parallel with the build, then runs `test:build` against the built `dist/` artifact.
- After all checks pass, the workflow deploys `dist/` to Cloudflare Pages with Wrangler (`wrangler pages deploy`). Pushes to `main` deploy to production; pull requests from this repository get preview deployments.
- Required repository secrets: `CLOUDFLARE_API_TOKEN` (Pages edit permission) and `CLOUDFLARE_ACCOUNT_ID`. The optional repository variable `CLOUDFLARE_PAGES_PROJECT` defaults to `awesome-temporary-root`. Without the token the deploy job is skipped with a notice. Disable the Pages Git integration's automatic builds once Wrangler deploys are active to avoid duplicate deployments.

## Content Rules

- Use `and` instead of `&` in headings, navigation, and prose.
- Keep relative links in `README.md` (`docs/devices/*.md`, `docs/modules/index.md`) working on both GitHub and VitePress.
- Do not hardcode listed entry counts; device and module tables change frequently.
- Never self-assign `Maintainer Verified`; preserve exact kernel (`uname -r`) and build uncertainty.
