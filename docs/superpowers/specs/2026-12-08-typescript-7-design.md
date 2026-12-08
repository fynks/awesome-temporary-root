# TypeScript 7 migration

Date: 2026-12-08
Status: proposed
Branch: `typescript-7`

## Intent

Move the whole project to TypeScript 7 and remove `vue-tsc` from the type-checking pipeline, without changing the built site, its runtime behaviour, or the current level of Vue SFC coverage.

The user chose the full TS 7 path over the stable split and the third-party bridge. That choice accepts a release-candidate compiler and an alpha Vue content mapper in exchange for checking `.ts` and `.vue` files with the native TS 7 compiler.

## Why now

- `bun check` already type-checks plain `.ts` with TypeScript 7.0.2 semantics, but it cannot run content mappers. The only TS 5/6 piece left is `vue-tsc`.
- TypeScript 7.1 adds the content-mapper hook; `@vue/content-mapper` implements it for Vue SFCs.
- The repo is small (8 TS files, 3 test/sync scripts, 6 SFCs), so the migration cost is low and the result is easier to reason about than a Volar/TS 6 compatibility shim.

## Goals

- Use `tsc` from TypeScript 7.1 as the single type checker for every file in the project.
- Check `.vue` SFCs through `@vue/content-mapper`, with diagnostics mapped back to the `.vue` source.
- Port `scripts/*.mjs` to typed `.ts` and include them in type checking.
- Modernise `tsconfig.json` for TS 7 defaults and modern module semantics.
- Adopt modern TypeScript syntax only where it removes real unsafety or duplication.
- Keep the full check at or below the current wall-clock baseline (3.24 s on this machine).
- Keep `bun run test:indexes`, `bun run build`, and `bun run test:build` passing with unchanged output.

## Non-goals

- No VitePress, Vue, Vite, or PWA runtime upgrades.
- No visual, content, URL, search, or PWA behaviour changes.
- No Markdown page type-checking (`@vue/content-mapper` has a `vitepress` format; adding it is a separate change).
- No ESLint, formatter, or new lint rules.
- No TS 6 fallback running alongside the TS 7 check in CI. The point is one pipeline.
- No `bun check` as the CI check: Bun 1.4.5 cannot execute content mappers (`--runExternalCode` is unknown).

## Anti-goals

- Losing an SFC diagnostic that `vue-tsc` reports today.
- Loosening `strict`, adding `@ts-ignore`, or suppressing a new error just to make the beta pass.
- Letting `@vue/content-mapper` or TypeScript resolve to a floating `beta`/`rc` range. `--runExternalCode` executes dependency code, so both packages are pinned exactly.
- Shipping a slower full check than the current 3.24 s baseline.
- Leaving a second, incomplete type-check command that looks authoritative.

## Constraints

- TypeScript 7.1 is not stable at the time of writing: `latest` is 7.0.2, `rc` is 7.1.1-rc.
- `@vue/content-mapper` is `4.0.0-alpha.10`. Its peer range accepts `>=7.1.0-beta || >=7.1.1-0 || >=7.2.0-0`.
- The mapper spawns `node server.js`, so Node 20.19+/22.12+ must exist in CI and locally. The repo already has `.nvmrc` = `26`.
- `--runExternalCode` is required on the CLI and cannot live in `tsconfig.json`.
- `vue-tsc` is removed. Editor support needs the TS 7 language server with content mappers enabled.
- Vite/VitePress never used `vue-tsc`; the site build is unaffected by the checker swap.

## Approaches considered

1. **Stable split.** TS 7 via `bun check` for `.ts`; TypeScript 6 only inside `vue-tsc` for `.vue`. Stable, but does not put SFC checks on TS 7.
2. **Full TS 7.** TypeScript 7.1 RC + `@vue/content-mapper`; `tsc --runExternalCode` replaces both `bun check` and `vue-tsc`. Chosen.
3. **Third-party bridge.** TypeScript 7 plus a GitHub-hosted `vue-typecheck` bridge, keeping `vue-tsc` as a reference. More moving parts and a non-registry dependency.

Approach 2 is chosen because it is the only standard TS 7 path that checks `.vue` files, and the current SFCs use only mainstream Vue 3 syntax. The beta/alpha risk is mitigated by exact pins, a diagnostic parity check, and a deliberate-error test.

## Design

### Dependencies

Remove:

- `vue-tsc`
- `typescript@^5`

Add, pinned exactly:

- `typescript`: `7.1.1-rc` (or the first stable 7.1.x if one ships before implementation)
- `@vue/content-mapper`: `4.0.0-alpha.10`

Keep `vue`, `vitepress`, `@vite-pwa/vitepress`, `vitepress-plugin-llms`, and `@types/node`.

Do not add `@types/bun`: the ported scripts use `node:fs/promises` and `node:path`, which `@types/node` already covers.

### tsconfig

Top level, next to `compilerOptions`:

```jsonc
"contentMappers": [
  {
    "package": "@vue/content-mapper",
    "extensions": [".vue"],
    "options": { "target": 3.5 }
  }
]
```

Compiler options:

- Keep `noEmit`, `allowImportingTsExtensions`, `skipLibCheck`, `moduleResolution: "bundler"`, `lib`, and `types`.
- Remove options that TS 7 ignores or always enables: `strict`, `module`, `moduleResolution` if redundant, `esModuleInterop`, `isolatedModules` (covered by `verbatimModuleSyntax`), and `resolveJsonModule` (no JSON imports).
- Add `moduleDetection: "force"` and `verbatimModuleSyntax: true`.
- Try `erasableSyntaxOnly: true`; drop it only if the mapper's generated code trips it. Do not drop it for hand-written code.
- Keep `noUncheckedSideEffectImports` at the TS 7 default. `vitepress/client` already declares `*.css` through `vite/client`; add a local declaration only if a real project file needs it.
- Include `scripts/**/*.ts`; remove the `.mjs` glob.
- Do not enable `noUncheckedIndexedAccess` in this migration. It would force unrelated table-loader rewrites; it is a separate quality change.

Remove `docs/.vitepress/env.d.ts`'s `declare module '*.vue'`. With a content mapper, `.vue` imports must resolve to the real component types, not a generic component shim. Keep the file only if another ambient declaration is still needed.

Add the `.ts` extension to every relative import (`../theme/filters.ts`, `../filters.ts`, etc.) so Vite's native config loader no longer warns and the module graph is explicit.

### Scripts

Rename:

- `scripts/sync-readme.mjs` → `.ts`
- `scripts/test-indexes.mjs` → `.ts`
- `scripts/test-build.mjs` → `.ts`

Use `glob` from `node:fs/promises` instead of `Bun.Glob` so the scripts are typed by `@types/node` and stay portable. Add explicit types where inference is weak (`countRows`, load results, async helpers).

Package scripts:

```jsonc
"sync:readme": "bun scripts/sync-readme.ts",
"check": "bun scripts/sync-readme.ts && tsc --runExternalCode --noEmit -p tsconfig.json",
"test:indexes": "bun scripts/test-indexes.ts",
"test:build": "bun scripts/test-build.ts"
```

Remove `check:ts` or rename it to an explicitly non-authoritative fast check. CI must call `check`, never the fast command.

CI: add `actions/setup-node@v5` with `node-version-file: .nvmrc` before the Bun steps that run `check`, so the mapper's `node server.js` process is guaranteed.

### Modern TypeScript and code changes

Adopt, in this order, only where they improve the current code:

- `useUrlState`: a `const` type parameter plus a mapped return type (`{ [P in K[number]]: string }`) so callers get real key types. Remove `as const` at the two call sites.
- `filters.ts`: export an `isDeviceStatus` type guard; use it in the device loader instead of casting `<kbd>` text to `DeviceStatus`.
- `DeviceExplorer.vue`: remove non-null assertions by binding `diagResult.value` to a local; keep the same output.
- `markdown-table.ts`: type the `sanitize` replace callback explicitly.
- Use `Object.hasOwn` for status membership rather than `in`.
- `satisfies` where it makes a literal table's contract explicit without widening it.
- `verbatimModuleSyntax` already matches the existing `import type` style; fix any remaining value/type import that it flags.

Do not rewrite working logic for style. No `toSorted`, `groupBy`, or Vue `defineModel` changes unless the checker itself requires them.

### Diagnostics and fallback

Before changing code, capture the current `vue-tsc` result (clean) and the baseline timings:

- `bun run check`: 3.24 s
- `bun run test:indexes`: 1.18 s
- `bun run build`: 5.00 s
- `bun run test:build`: 0.024 s

Then:

1. Install the pinned packages and run `tsc --runExternalCode --noEmit`. Compare the diagnostics set, not just the exit code.
2. Add a temporary type error in a `<script setup>` block and another in a template expression; confirm both are reported at the `.vue` position. Remove them.
3. If the mapper cannot check a construct used by these SFCs, stop and report. Do not hide it with a shim or an ambient declaration. The fallback is approach 1, not a weakened check.

## Verification

- `bun install` resolves the exact pinned versions (the repo does not commit `bun.lock`)
- `bun run check` is clean and no slower than 3.24 s.
- `bun run test:indexes` passes with 266 device rows and 187 module/app rows.
- `bun run build` passes; `bun run test:build` passes with 18 pages.
- `bun pm ls` contains no `vue-tsc`, `@volar/*`, or `typescript@5`.
- `git diff` contains no content, style, or generated `docs/guide.md` changes beyond the section-marker text if the sync script's comment changes.
- A deliberate `.vue` error fails `bun run check`.
- The built site's key output checks (home layout, server-rendered explorers, offline precache, canonical/manifest/h1/alt/link checks) are unchanged.

## Risks

| Risk | Mitigation |
| --- | --- |
| Alpha mapper misses a Vue construct | Diagnostic parity check; deliberate-error test; stop and fall back if coverage drops |
| TS 7.1 RC compiler bug | Exact pin; small codebase; `tsc` only runs in `check`, not the site build |
| `--runExternalCode` supply-chain risk | Pin exact versions in `package.json`; the repo intentionally ignores `bun.lock`, so the pins are the guard |
| Node missing in CI | `actions/setup-node` with `.nvmrc` |
| New defaults expose latent errors | Fix real errors; do not loosen `strict` or add ignores |
| Check gets slower | Compare against the 3.24 s baseline; tsc 7 native plus one mapper process should stay below it |

## Definition of done

- One TS 7.1 `tsc --runExternalCode` check covers `.ts` and `.vue`.
- No `vue-tsc`, Volar, or TypeScript 5/6 dependency remains.
- Scripts are TypeScript and type-checked.
- `tsconfig.json` uses TS 7 defaults and modern module settings.
- All four verification commands pass, the deliberate-error test proves SFC coverage, and the check is not slower than baseline.
