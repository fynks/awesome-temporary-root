# tsc-rs@0.9.1 — Compatibility & Coverage Findings

Evaluated against https://github.com/fynks/awesome-temporary-root at commit
`b78796a1af061db72e5d526934faca8189a8ec0d` (branch `arena/99fbceff-awesome-temporary-root`).

## Tool identity

- **Package:** `tsc-rs@0.9.1` (installed as a devDependency via `bun add -d tsc-rs@0.9.1`).
- **Binary:** `node_modules/.bin/tsc-rs` → `bin/tsc-rs.js` shim that launches the native binary.
- **Implemented TypeScript version:** `Version 7.2.0-dev.20261208.1` (the Go/typescript-go line, ported to Rust).
- **Version drift:** the repo pins `typescript@7.1.2`; tsc-rs implements `7.2.0-dev.20261208.1`.
  This is a **newer** dev build than the pinned dependency. Language-feature surface is
  broadly compatible, but it is not an exact version match.

## What tsc-rs supports

1. **Standard `tsc` CLI.** `--help` matches the TypeScript compiler interface:
   `-p <tsconfig>`, `--noEmit`, `--watch`, `--all`, `--version`, etc.
2. **Reads the existing `tsconfig.json`** (extends/include/compilerOptions) without modification.
3. **`.ts` and `.d.ts` handling** — processes the full dependency graph (470 files in `--listFiles`).
4. **`.vue` files / `@vue/content-mapper`** — **supported, but only when the
   `--runExternalCode` flag is passed.** This is the key finding:
   - Without the flag: `tsconfig.json(15,3): error TS18068: Content mappers require the
     '--runExternalCode' command line flag to be enabled.` and every `.vue` import fails
     with `TS2307`.
   - With `--runExternalCode`: **exits 0 on the clean repo** and type-checks all **7 local
     `.vue` SFCs** in `docs/.vitepress/theme/components/` — the exact same set that
     `bun check --runExternalCode` checks. Coverage is empirically equivalent.
5. **`--runExternalCode` flag** — explicitly allows loading external content-mapper
   plugins that execute code during compilation (the same security gate Bun uses).
6. **`--fast` flag** — a separate parallel-mode optimization. It reproduces diagnostics
   for the representative fixtures tested here, but the project documents it as having
   known correctness limitations and requires independent reliability evidence.

## Compatibility test results (10 checks)

| # | Check | Result |
|---|---|---|
| 1 | Understands existing `tsconfig.json` | ✅ Yes (reads it unchanged) |
| 2 | Supports project TS syntax | ✅ Yes (TS 7.2.0-dev) |
| 3 | Processes `.ts` and `.d.ts` files | ✅ Yes |
| 4 | Handles `.vue` files + `@vue/content-mapper` | ✅ Yes **only with `--runExternalCode`**; ❌ without it (TS18068/TS2307) |
| 5 | Reproduces existing checker's effective type coverage | ✅ Yes — same 7 local `.vue` SFCs + full `.ts`/`.d.ts` graph, empirically confirmed via `--listFiles` |
| 6 | Reports genuine TypeScript errors | ✅ Yes — fixtures produced TS2322 |
| 7 | Nonzero exit code on errors | ✅ Yes (exit 2 on fixtures) |
| 8 | Works with existing Bun + Node environment | ✅ Yes (runs under Bun/Node 22 sandbox) |
| 9 | Interferes with VitePress / production build | ✅ No (tsc-rs is check-only; build uses `vitepress build`) |
| 10 | Known incompatibilities with dep versions | ⚠️ Version drift: implements TS 7.2.0-dev vs pinned `typescript@7.1.2` |

## Diagnostic-equivalence fixtures (temporary, removed after)

Two temporary fixtures were created, both checkers run, fixtures removed:

**`.ts` fixture** (`scripts/__tscrs_fixture.ts`):
```ts
const broken: number = "this is a string, not a number"
export {}
```

**`.vue` fixture** (`docs/.vitepress/theme/components/__tscrs_fixture.vue`):
```vue
<script setup lang="ts">
const broken: number = "this is a string, not a number"
</script>
<template><div /></template>
```

**`bun check --runExternalCode`** detected **both**:
```
docs/.vitepress/theme/components/__tscrs_fixture.vue(3,7): error TS2322: Type 'string' is not assignable to type 'number'.
scripts/__tscrs_fixture.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.
Found 2 errors in 2 files, checked 50 files  (exit 1)
```

**`tsc-rs -p tsconfig.json --runExternalCode`** detected **both** with identical
diagnostics and positions (exit 2):
```
docs/.vitepress/theme/components/__tscrs_fixture.vue(3,7): error TS2322: Type 'string' is not assignable to type 'number'.
scripts/__tscrs_fixture.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.
```

**Conclusion:** tsc-rs **can** reproduce Bun's type-checking coverage, including the
Vue content-mapper path — **provided `--runExternalCode` is passed**. The upstream
README's default examples omit this flag and would fail on this repo. Any integration
must use `tsc-rs -p tsconfig.json --runExternalCode`.

## What tsc-rs does NOT do

- It is **not a drop-in replacement for the `typescript` npm package** at runtime for
  tooling that imports the TS compiler API (VitePress/Vue tooling, IDE language servers,
  plugins). The `@tsc-rs/typescript` package is the API-compatible shim, but the repo
  keeps `typescript@7.1.2` for build tooling; tsc-rs is only a checker CLI.
- **`--fast`** has documented correctness limitations and is not enabled by default here.
- Version drift (7.2.0-dev vs 7.1.2) means it is not an exact match to the pinned compiler.
