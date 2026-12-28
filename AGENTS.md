# AGENTS.md

## Overview

VitePress 2 documentation site and GitHub reference for temporary Android root on locked bootloaders (Bun `1.5.0`, Node `26`).

## Source of Truth

- `README.md`: Canonical GitHub guide (tools, quick start, FAQ, and links to subpages).
- `docs/guide.md`: Generated subset of `README.md` by `scripts/sync-readme.ts` (do not edit manually). The site guide keeps the setup path (what temporary root is, verify, tools, quick start, FAQ). Device catalogs, module tables, and CVE write-ups stay on their own pages; the script links those instead of copying them. The GitHub-only header (`<!-- web-app-link:start -->` ... `<!-- web-app-link:end -->`) is not copied.
- `docs/devices/*.md`: Uncollapsed brand device tables and status definitions.
- `docs/modules/index.md`: Uncollapsed module and app compatibility tables.
- `docs/index.md` and `docs/.vitepress/`: Home page, navigation, PWA, and `llms.txt` config. The device and module explorers derive their indexes at build time from the Markdown tables; do not maintain a separate database. The `docs/.vitepress/data/*.data.ts` loaders use `createContentLoader` with the indexers in `devices.ts` and `modules.ts` beside them; `createContentLoader` throws outside a VitePress process, so tests import the indexers. Table parsing lives in `docs/.vitepress/data/markdown-table.ts` (escaped pipes, code spans, header validation, HTML sanitization); search and filter logic lives in `docs/.vitepress/theme/filters.ts`.
- PWA icons: `scripts/generate-icons.py` (Pillow) renders all raster assets in `docs/public/` from the ghost geometry in `docs/public/images/ghost-light.svg`. Re-run it after changing the brand mark; `docs/public/offline.html` is the offline fallback page.
- `.github/ISSUE_TEMPLATE/`: YAML issue forms (`device_report.yml`, `module_report.yml`, `correction.yml`) plus `config.yml` (blank issues disabled, contact links). Keep form fields and outcome options in sync with the evidence rules in `CONTRIBUTING.md` and the status vocabularies in `docs/devices/index.md` and `docs/modules/index.md`; titles carry the `[Device]`, `[Module]`, and `[Correction]` prefixes.
- `docs/vulnerabilities.md`: Concise methods and research evidence, linked from the canonical guide.

## Commands

- `bun run sync:readme`: Sync `README.md` to `docs/guide.md`.
- `bun run dev`: Sync guide and start VitePress dev server.
- `bun run check`: Sync guide and type-check every `.ts` and `.vue` file with Bun 1.5's built-in checker (`bun check --runExternalCode`) and TypeScript 7.1 through `@vue/content-mapper`. The mapper starts a Node process, so Node from `.nvmrc` must be available.
- `bun run lint`: Lint `scripts/` and `docs/.vitepress/` with Bun's built-in linter (no ESLint install). It covers `.ts` files; Vue single-file components need an ESLint config, which this repository does not carry.
- `bun run build`: Sync guide and build static site into `dist/`.
- `bun run test`: Check that every Markdown table row is indexed and that ids stay unique, then smoke-test the built pages when `dist/` exists.
- All scripts are TypeScript and run under Bun, including the VitePress CLI and the sync script. `scripts/sync-readme.ts` and `scripts/test.ts` use Bun's own APIs (`Bun.file`, `Bun.write`, `Bun.Glob`, `import.meta.dir`); the VitePress config and data loaders stay on `node:` APIs because VitePress runs them under Node.

## Verification loop

Run these from the repository root after any content change, in this order: `bun run sync:readme`, `bun run lint`, `bun run build`, `bun run test`, `bun run check`. `bun run test` reads the generated pages in `dist/`, so it fails on a stale build (`the built device index has every row`) until `bun run build` has run — rebuild rather than assuming the test itself broke. `sync:readme` rewrites `docs/guide.md`; commit that generated file with the change. The row counts printed by `bun run test` (`Indexed N device rows and M module/app rows.`) are the numbers to quote anywhere else.

## CI and deployment

- `.github/workflows/ci.yml` runs the lint, type check, build and tests in one job (Node from `.nvmrc` is installed for the Vue content mapper), then deploys `dist/`. The built `dist/` is cached under a key that hashes every build input, and the build is skipped only on an exact match; when a new file outside `docs/` starts to affect the build, add it to that key.
- After all checks pass, the workflow deploys `dist/` to Cloudflare Pages with Wrangler (`wrangler pages deploy`). Pushes to `main` deploy to production; pull requests from this repository get preview deployments.
- Required repository secrets: `CLOUDFLARE_API_TOKEN` (Pages edit permission) and `CLOUDFLARE_ACCOUNT_ID`. The optional repository variable `CLOUDFLARE_PAGES_PROJECT` defaults to `awesome-temporary-root`. Without the token the deploy job is skipped with a notice. Disable the Pages Git integration's automatic builds once Wrangler deploys are active to avoid duplicate deployments.

## Content Rules

- Use `and` instead of `&` in headings, navigation, and prose.
- Keep relative links in `README.md` (`docs/devices/*.md`, `docs/modules/index.md`) working on GitHub. The interactive device finder is a web app: README links `https://awesome-temporary-root.pages.dev/devices/#find-a-device`, and the generated guide rewrites that to `/devices/#find-a-device` so preview and production stay on the same origin.
- Do not hardcode listed entry counts; device and module tables change frequently. Quote counts only in pull request bodies and other dated summaries.
- Never self-assign `Maintainer Verified`; preserve exact kernel (`uname -r`) and build uncertainty.
- Escape `|` inside a table cell as `\|`, keep code spans tight, and re-read a row after editing it. `scripts/test.ts` fails when a row does not parse, and a broad text substitution can silently invert a row's meaning.

## Writing for device owners

Every page is read by someone deciding whether to run a loader on their own phone. Write for that person, not for a maintainer or a developer.

- Never explain this repository to the reader: no rename or redirect history ("the old URL redirects", "formerly published as", repository moves), no pinned-commit or permalink preamble used to justify a row, no fork, branch or pull request history, no "source-only refresh", "this repository did not re-run it", "not Maintainer Verified by this project", "first entry in this index", "in this index", "already listed here".
- Never use positional references ("the row above", "the row below", "the profile above"). Name the model code, build ID or loader instead, so the text survives table reordering.
- Keep every warning that changes a decision: exact `uname -r` and firmware matching, do not transfer offsets to another model, do not retry in the same boot, boot-settle and CPU-load gates, locked-bootloader and Knox limits, what a reboot clears.
- Concise means denser, not thinner. When tightening a paragraph, keep every build ID, offset value, `FAIL=` code, attempt count and limit.
- A `(formerly X)` label stays when it helps someone identify an APK they already have; the URL mechanics behind a rename do not.
- Prefer a second loader cross-reference over a duplicate row: when another loader profiles a device that is already listed, link it from the existing row.

## Status labels

Pick the tag from the evidence, never from upstream's own flag. The definitions live in `docs/devices/index.md`; these are the working rules.

- `Tested`: upstream documents a run on that exact model, firmware build and kernel release.
- `Upstream profile`: a profile exists, no documented hardware run.
- `Experimental`, `Unverified candidate`, `Not supported`, `User Reported`: as defined in `docs/devices/index.md`.
- An upstream `verified: true` never promotes a row on its own. Note the flag inside the row and keep the tag at profile level.
- QEMU runs, vulnerability checks, "the race is won" reports and panics are not hardware results.
- Never invent a kernel release string. When upstream publishes only a prefix or nothing, say that in the row.

## Adding a device or loader row

- Match model, codename, firmware build, full `uname -r` and page size. A shared KMI, a kernel prefix or a "closest build" is not a match; if upstream gives only a prefix, say so in the row.
- Device rows go in `## Supported builds` (three columns: device and status, model or codename, build or kernel plus loader) or in `### Upstream kernel profiles` (two columns). Loader and app rows go in `## Module list` / `## App list` (four columns). Ids come from the table; `bun run test` fails on duplicates.
- Resolve a link to the canonical repository before adding it: device ports are deleted and re-uploaded under new owners, and a dead clone must not replace the original.
- Use the project's own name for a loader; do not coin a name for someone else's port.
- Carry the loader's caveats into the row: probabilistic hits and required re-runs, a parked process that must not be killed, one-firmware-only coverage, which manager the loader expects.

## Researching candidates

- Search every CVE the index tracks plus the engine names, then open each repository and read it. A search hit is not evidence, and a star count is not evidence.
- Reject and move on when a repository has no per-build support table, no firmware or `uname -r` string, no clone or install steps, or no stated device list.
- Reject clones of an engine that is already indexed when they change only the package name, and single-device ports that ship an offsets file and a build script with no recorded run.
- Automation tools belong in the loader list only when they enumerate what they support.
- Explain each rejection in the pull request body under a "Deliberately not added" heading; leave the reasoning out of the pages.

## Pull requests

- `gh pr edit <n> --body-file` exits 0 here without changing the body. Use `gh api --method PATCH repos/fynks/awesome-temporary-root/pulls/<n> --input <json>` with `{"body": "..."}`.
- Numbers in the body must match the diff at push time: commit count, file count, `+`/`-` totals from `gh pr view --json commits,changedFiles,additions,deletions`, and the row counts printed by `bun run test`. Re-check all of them after every push, not just after the first.
- Keep the body sectioned: scope, device rows, loader and version metadata, verification commands with their output, status discipline, wording changes, deliberately not added, files changed.
- Wait for `gh pr checks <n> --watch` to report green before calling the work finished.
