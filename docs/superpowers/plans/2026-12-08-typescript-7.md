# TypeScript 7 Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Type-check every `.ts` and `.vue` file with the TypeScript 7.1 native compiler, remove `vue-tsc`, and keep the site and its checks unchanged.

**Architecture:** Register `@vue/content-mapper` for `.vue` in `tsconfig.json` and run `tsc --runExternalCode --noEmit` as the single checker. Port the three Bun scripts to typed `.ts`, then modernise the small TypeScript surface where it removes unsafe casts or lost key types.

**Tech Stack:** Bun 1.4.5, Node 26, TypeScript 7.1.1-rc, `@vue/content-mapper` 4.0.0-alpha.10, VitePress 2, Vue 3.5.

**Spec:** `docs/superpowers/specs/2026-12-08-typescript-7-design.md`

## Global Constraints

- Pin `typescript` to `7.1.1-rc` exactly (or the first stable 7.1.x) and `@vue/content-mapper` to `4.0.0-alpha.10` exactly.
- The repository intentionally ignores `bun.lock`; exact `package.json` pins are the supply-chain guard.
- `tsc` runs only for checking; VitePress still builds with Vite/esbuild.
- Keep `strict` semantics and the current diagnostic coverage. Do not add `@ts-ignore` or loosen a compiler option.
- Full `bun run check` must stay at or below the 3.24 s baseline on this machine.
- The built site's behaviour and output checks must not change.
- Use `and`, not `&`, in headings and prose.
- Do not hardcode device, module, or page counts in source.

## Review Focus

- **A `.vue` template typo must still fail the check.** The mapper reports template errors at `.vue` spans; a silent pass would be a regression.
- **A `.vue` script type error must still fail the check.** Removing the `*.vue` ambient shim must not turn SFC imports into `any`.
- **A malformed device table must still fail the build.** The index loader's line and column validation must survive the type-guard change.
- **`useUrlState` must keep arbitrary query keys working.** The mapped return type must not break `state[key]` with a union key.
- **CI must have Node for the mapper process.** `tsc` spawns `node server.js`; a Bun-only runner would fail the check even though the site builds.

---

### Task 1: Swap the checker and prove `.vue` coverage

**Files:**
- Modify: `package.json`
- Modify: `tsconfig.json`
- Delete: `docs/.vitepress/env.d.ts`
- Test: temporary `docs/.vitepress/theme/components/__ts7_probe.vue`

**Interfaces:**
- Produces: `bun run check` runs `tsc --runExternalCode --noEmit -p tsconfig.json` and covers `.ts` and `.vue`.
- Produces: `contentMappers` entry for `@vue/content-mapper` with `extensions: [".vue"]`.

- [ ] **Step 1: Record the current clean baseline**

Run:

```bash
bun run check
bun run test:indexes
```

Expected: both pass. Save the check time from the output for comparison.

- [ ] **Step 2: Update dependencies and scripts in `package.json`**

Replace the `typescript` and `vue-tsc` devDependencies with:

```json
"@vue/content-mapper": "4.0.0-alpha.10",
"typescript": "7.1.1-rc"
```

Set:

```json
"check": "bun scripts/sync-readme.mjs && tsc --runExternalCode --noEmit -p tsconfig.json"
```

Remove `check:ts`. Leave the other scripts on `.mjs` until Task 2.

- [ ] **Step 3: Configure `tsconfig.json`**

Add, beside `compilerOptions`:

```json
"contentMappers": [
  {
    "package": "@vue/content-mapper",
    "extensions": [".vue"],
    "options": { "target": 3.5 }
  }
]
```

In `compilerOptions`:

- Keep `noEmit`, `allowImportingTsExtensions`, `skipLibCheck`, `moduleResolution`, `lib`, and `types`.
- Remove `strict`, `module`, `esModuleInterop`, `isolatedModules`, and `resolveJsonModule`.
- Add `"moduleDetection": "force"` and `"verbatimModuleSyntax": true`.
- Add `"erasableSyntaxOnly": true`; remove it only if the mapper's generated code reports non-erasable syntax.
- Change the include glob from `scripts/**/*.mjs` to `scripts/**/*.ts`.

- [ ] **Step 4: Delete the generic `.vue` shim**

Delete `docs/.vitepress/env.d.ts`. With the content mapper, `.vue` imports must resolve to real component types.

- [ ] **Step 5: Install and run the clean check**

Run:

```bash
bun install
bun run check
```

Expected: clean. If the mapper or compiler reports a real type error, fix it before continuing.

- [ ] **Step 6: Prove script-block checking**

Create `docs/.vitepress/theme/components/__ts7_probe.vue`:

```vue
<script setup lang="ts">
const count: number = 'not a number'
</script>

<template><p>{{ count.toFixed(2) }}</p></template>
```

Run `bun run check`.

Expected: FAIL with `TS2322` at the probe's `.vue` line. Delete the probe.

- [ ] **Step 7: Prove template checking**

Create the same probe with:

```vue
<template><p>{{ missing.value }}</p></template>
```

Run `bun run check`.

Expected: FAIL with a `TS2339`/`TS18004`-class error at the probe's template line. Delete the probe.

- [ ] **Step 8: Commit**

```bash
git add package.json tsconfig.json docs/.vitepress/env.d.ts
git commit -m "build: type-check Vue files with TypeScript 7"
```

---

### Task 2: Port the scripts to TypeScript

**Files:**
- Rename: `scripts/sync-readme.mjs` → `scripts/sync-readme.ts`
- Rename: `scripts/test-indexes.mjs` → `scripts/test-indexes.ts`
- Rename: `scripts/test-build.mjs` → `scripts/test-build.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `bun run sync:readme`, `bun run test:indexes`, and `bun run test:build` execute `.ts` scripts.
- Produces: all three scripts type-check under Task 1's config.

- [ ] **Step 1: Rename the three scripts**

Use `git mv` so history follows the files.

- [ ] **Step 2: Type `sync-readme.ts`**

Keep the logic identical. Add explicit `string` types for `readme`, `body`, and `page`; keep `import.meta.dirname`.

- [ ] **Step 3: Replace `Bun.Glob` with Node's `glob` in `test-indexes.ts`**

Import `glob` from `node:fs/promises`. Replace the device scan with:

```ts
const files = (await Array.fromAsync(glob('docs/devices/*.md'))).map(file => `${process.cwd()}/${file}`)
```

Annotate `countRows(text: string, heading: string): number` and any other parameter that would otherwise be implicit `any`. Keep every assertion and message.

- [ ] **Step 4: Replace `Bun.Glob` with Node's `glob` in `test-build.ts`**

Replace:

```ts
const htmlFiles = (await Array.fromAsync(new Bun.Glob('**/*.html').scan('dist'))).filter(...)
```

with:

```ts
const htmlFiles = (await Array.fromAsync(glob('**/*.html', { cwd: 'dist' }))).filter(...)
```

Keep the `existsSync` import behavior and every assertion.

- [ ] **Step 5: Update `package.json` scripts**

```json
"sync:readme": "bun scripts/sync-readme.ts",
"check": "bun scripts/sync-readme.ts && tsc --runExternalCode --noEmit -p tsconfig.json",
"dev": "bun scripts/sync-readme.ts && bunx vitepress dev docs --host 0.0.0.0",
"build": "bun scripts/sync-readme.ts && bunx vitepress build docs",
"test:indexes": "bun scripts/test-indexes.ts",
"test:build": "bun scripts/test-build.ts"
```

- [ ] **Step 6: Run the script and check suite**

```bash
bun run test:indexes
bun run build
bun run test:build
bun run check
```

Expected: 266 device rows, 187 module/app rows, 18 built pages, and a clean check.

- [ ] **Step 7: Commit**

```bash
git add package.json scripts/
git commit -m "refactor(scripts): port build and index tests to TypeScript"
```

---

### Task 3: Modernise the TypeScript surface

**Files:**
- Modify: `docs/.vitepress/theme/filters.ts`
- Modify: `docs/.vitepress/theme/components/useUrlState.ts`
- Modify: `docs/.vitepress/theme/components/DeviceExplorer.vue`
- Modify: `docs/.vitepress/theme/components/ModuleExplorer.vue`
- Modify: `docs/.vitepress/theme/components/PwaNotices.vue`
- Modify: `docs/.vitepress/theme/components/PwaStatus.vue`
- Modify: `docs/.vitepress/data/devices.data.ts`
- Modify: `docs/.vitepress/data/modules.data.ts`
- Modify: `docs/.vitepress/data/markdown-table.ts`

**Interfaces:**
- Produces: `isDeviceStatus(value: string): value is DeviceStatus`.
- Produces: `useUrlState<const K extends readonly string[]>(keys: K): { [P in K[number]]: string }`.
- Consumes: `STATUS_LABELS` from `filters.ts`.

- [ ] **Step 1: Add the status guard**

In `filters.ts`:

```ts
export const isDeviceStatus = (value: string): value is DeviceStatus =>
  Object.hasOwn(STATUS_LABELS, value)
```

Use `isDeviceStatus` in `statusesOf` instead of `status in STATUS_LABELS` and the `<DeviceStatus>` cast. Preserve the existing `Unknown status ... in file at line ...` error for unknown labels.

- [ ] **Step 2: Add `.ts` extensions to relative imports**

Update the data loaders, `useUrlState.ts`, the two explorer SFCs, and the two PWA SFCs so relative TypeScript imports end in `.ts`.

- [ ] **Step 3: Type `useUrlState` by its keys**

Use:

```ts
export function useUrlState<const K extends readonly string[]>(keys: K): { [P in K[number]]: string } {
  const state = reactive(Object.fromEntries(keys.map(key => [key, '']))) as { [P in K[number]]: string }
  // existing read/write bodies, with the same behavior
}
```

Remove `as const` from the `useUrlState([...])` calls in `DeviceExplorer.vue` and `ModuleExplorer.vue`. Keep `state[key]` writes working by indexing with `K[number]`.

- [ ] **Step 4: Remove non-null assertions in `DeviceExplorer.vue`**

Bind `diagResult.value` to a local inside the `diagMatches` and `diagFields` computeds, then use the local. Output must be identical.

- [ ] **Step 5: Type the sanitizer callback**

In `markdown-table.ts`, annotate the `sanitize` replace callback parameters explicitly as `(match: string, attribute: string, value: string)`.

- [ ] **Step 6: Prove `useUrlState` still accepts arbitrary keys**

Create a temporary `docs/.vitepress/theme/components/__url_state_probe.ts`:

```ts
import { useUrlState } from './useUrlState.ts'

const state = useUrlState(['q', 'brand'])
state.q = 'pixel'
state.brand = 'Google Pixel'
```

Run `bun run check`. Expected: clean, proving the mapped return type keeps individual keys. Delete the probe.

- [ ] **Step 7: Prove a malformed device table still fails**

Add a table row with one cell too few to an existing `docs/devices/*.md` table, run `bun run test:indexes`, and confirm it fails with the `Expected N cells` error. Revert the row exactly.

- [ ] **Step 8: Check and run the index tests**

```bash
bun run check
bun run test:indexes
```

Expected: clean, and the same row counts and assertions pass.

- [ ] **Step 9: Build and verify the site**

```bash
bun run build
bun run test:build
```

Expected: 18 pages pass the built-page checks.

- [ ] **Step 10: Commit**

```bash
git add docs/.vitepress
git commit -m "refactor: adopt TypeScript 7 module and type patterns"
```

---

### Task 4: Update CI and developer docs

**Files:**
- Modify: `.github/workflows/ci.yml`
- Modify: `AGENTS.md`
- Modify: `CONTRIBUTING.md`

**Interfaces:**
- Produces: the CI `check` job installs Node from `.nvmrc` before running `bun run check`.

- [ ] **Step 1: Add Node to the check job**

In the `check` job, before `bun install`, add:

```yaml
- uses: actions/setup-node@v5
  with:
    node-version-file: .nvmrc
```

Do not add it to the build job unless a build step needs it.

- [ ] **Step 2: Update `AGENTS.md`**

Change the commands to mention `scripts/*.ts`, state that `bun run check` uses TypeScript 7.1 with `@vue/content-mapper`, and note the Node requirement for the mapper process.

- [ ] **Step 3: Update `CONTRIBUTING.md`**

Replace the "Bun's built-in type checker" sentence with the TS 7/content-mapper check, and keep the Bun version guidance.

- [ ] **Step 4: Validate the workflow YAML**

Run:

```bash
bun -e "console.log(Bun.YAML.parse(await Bun.file('.github/workflows/ci.yml').text()) ? 'yaml ok' : 'yaml empty')"
```

Expected: `yaml ok`.

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/ci.yml AGENTS.md CONTRIBUTING.md
git commit -m "ci: install Node for the TypeScript content mapper"
```

---

### Task 5: Final verification and cleanup

**Files:**
- Verify only; no new source files.

- [ ] **Step 1: Prove no old checker remains**

```bash
git grep -n "vue-tsc\|@volar/typescript\|scripts/.*\.mjs" -- ':!docs/superpowers'
bun pm ls
```

Expected: no `vue-tsc`, no TS 5/6 `typescript`, no `.mjs` script references. `bun pm ls` shows TypeScript 7.1.1-rc and `@vue/content-mapper`.

- [ ] **Step 2: Run the full local gate**

```bash
bun run check
bun run test:indexes
bun run build
bun run test:build
```

Expected: clean check at or below 3.24 s, 266 + 187 rows, 18 pages. Record the check time.

- [ ] **Step 3: Re-run the deliberate `.vue` error probe**

Create a temporary SFC with a template typo, run `bun run check`, confirm it fails at the `.vue` span, and delete the probe. This is the final proof that SFC coverage was not lost.

- [ ] **Step 4: Review the diff**

```bash
git diff --stat
git diff
```

Expected: only the dependency, config, script, CI, and small TypeScript-surface changes described here. No content, style, search behavior, or generated `docs/guide.md` changes beyond the sync comment.

- [ ] **Step 5: Commit any final cleanup**

```bash
git add -A
git commit -m "chore: finish TypeScript 7 migration"
```
