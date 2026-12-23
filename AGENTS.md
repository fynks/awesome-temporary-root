# AGENTS.md

## Overview

VitePress 2 documentation site and GitHub reference for temporary Android root on locked bootloaders (Bun `1.5.0`, Node `26`).

## Source of Truth

- `README.md`: Canonical guide source (includes tools, quick start, FAQ, and links to subpages).
- `docs/guide.md`: Generated from `README.md` by `scripts/sync-readme.ts` (do not edit manually; content inside `<!-- web-app-link:start -->` ... `<!-- web-app-link:end -->` is stripped).
- `docs/devices/*.md`: Uncollapsed brand device tables and status definitions.
- `docs/modules/index.md`: Uncollapsed module and app compatibility tables.
- `docs/index.md` and `docs/.vitepress/`: Home page, navigation, PWA, and `llms.txt` config. The device and module explorers derive their indexes at build time from the Markdown tables; do not maintain a separate database. The `docs/.vitepress/data/*.data.ts` loaders use `createContentLoader` with the indexers in `devices.ts` and `modules.ts` beside them; `createContentLoader` throws outside a VitePress process, so tests import the indexers. Table parsing lives in `docs/.vitepress/data/markdown-table.ts` (escaped pipes, code spans, header validation, HTML sanitization); search and filter logic lives in `docs/.vitepress/theme/filters.ts`.
- PWA icons: `scripts/generate-icons.py` (Pillow) renders all raster assets in `docs/public/` from the ghost geometry in `docs/public/images/ghost-light.svg`. Re-run it after changing the brand mark; `docs/public/offline.html` is the offline fallback page.
- `docs/vulnerabilities.md`: Concise methods and research evidence, linked from the canonical guide.

## Commands

- `bun run sync:readme`: Sync `README.md` to `docs/guide.md`.
- `bun run dev`: Sync guide and start VitePress dev server.
- `bun run check`: Sync guide and type-check every `.ts` and `.vue` file with Bun 1.5's built-in checker (`bun check --runExternalCode`) and TypeScript 7.1 through `@vue/content-mapper`. The mapper starts a Node process, so Node from `.nvmrc` must be available.
- `bun run lint`: Lint `scripts/` and `docs/.vitepress/` with Bun's built-in linter (no ESLint install). It covers `.ts` files; Vue single-file components need an ESLint config, which this repository does not carry.
- `bun run build`: Sync guide and build static site into `dist/`.
- `bun run test`: Check that every Markdown table row is indexed and that ids stay unique, then smoke-test the built pages when `dist/` exists.
- All scripts are TypeScript and run under Bun, including the VitePress CLI and the sync script. `scripts/sync-readme.ts` and `scripts/test.ts` use Bun's own APIs (`Bun.file`, `Bun.write`, `Bun.Glob`, `import.meta.dir`); the VitePress config and data loaders stay on `node:` APIs because VitePress runs them under Node.

## CI and deployment

- `.github/workflows/ci.yml` runs the lint, type check, build and tests in one job (Node from `.nvmrc` is installed for the Vue content mapper), then deploys `dist/`. The built `dist/` is cached under a key that hashes every build input, and the build is skipped only on an exact match; when a new file outside `docs/` starts to affect the build, add it to that key.
- After all checks pass, the workflow deploys `dist/` to Cloudflare Pages with Wrangler (`wrangler pages deploy`). Pushes to `main` deploy to production; pull requests from this repository get preview deployments.
- Required repository secrets: `CLOUDFLARE_API_TOKEN` (Pages edit permission) and `CLOUDFLARE_ACCOUNT_ID`. The optional repository variable `CLOUDFLARE_PAGES_PROJECT` defaults to `awesome-temporary-root`. Without the token the deploy job is skipped with a notice. Disable the Pages Git integration's automatic builds once Wrangler deploys are active to avoid duplicate deployments.

## Content Rules

- Use `and` instead of `&` in headings, navigation, and prose.
- Keep relative links in `README.md` (`docs/devices/*.md`, `docs/modules/index.md`) working on both GitHub and VitePress.
- Do not hardcode listed entry counts; device and module tables change frequently.
- Never self-assign `Maintainer Verified`; preserve exact kernel (`uname -r`) and build uncertainty.
