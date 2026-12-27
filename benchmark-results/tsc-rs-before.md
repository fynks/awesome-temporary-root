# BEFORE Benchmark — tsc-rs Evaluation (Awesome Temporary Root)

Baseline measurements collected **before** any tsc-rs installation or configuration
change. The existing toolchain is unchanged at this point.

## Environment

| Property | Value |
|---|---|
| OS | Linux 6.1.158+ x86_64 (Debian 12) |
| CPU | 2 vCPU — Intel(R) Xeon(R) Processor @ 2.60GHz |
| RAM | 3.8 GiB |
| Bun | 1.5.0 |
| Node.js | v22.22.3 (repo `.nvmrc` pins Node 26; only 22 available in this sandbox) |
| `typescript` dep | 7.1.2 |

**Environment caveat:** the repo pins Node 26 via `.nvmrc`, but only Node 22 is
available in the evaluation sandbox. Bun's `@vue/content-mapper` runs a Node
child process for `.vue` type-mapping; this smoke-tests under Node 22 and behaves
correctly here, but CI (Node 26) may differ slightly. Results are internally
consistent because BEFORE and AFTER runs use the same sandbox.

## Existing execution pipeline

| Command | What it does |
|---|---|
| `bun install --frozen-lockfile` | Install dependencies from `bun.lock` |
| `bun run lint` | `bun lint --no-script` (Bun's built-in linter) |
| `bun check --runExternalCode` | Type-check `.ts` + `.vue` via Bun's checker + `@vue/content-mapper` (spawns a Node process for SFC mapping) |
| `bun run check` | `bun scripts/sync-readme.ts && bun check --runExternalCode` (regenerate `docs/guide.md`, then type-check) |
| `bun run build` | `bun scripts/sync-readme.ts && vitepress build docs` (VitePress production build) |
| `bun run test` | `bun scripts/test.ts` (import indexers; smoke-test `dist` when present) |

**Type-check coverage (`bun check --runExternalCode`):** 48 project files total —
12 `.ts` + 1 `.d.ts` + 7 local `.vue` SFCs in `docs/.vitepress/theme/components/`
+ 2 `scripts/*.ts`, plus the VitePress/plugin dependency graph. The 7 local `.vue`
files are checked **only** because `tsconfig.json` uses `contentMappers` with
`@vue/content-mapper` under `--runExternalCode`.

## Methodology

- Timing source: wall-clock `date +%s.%N` (seconds, 3–4 decimals) around each command.
- Median (not single-shot) reported; min/max shown for spread.
- **Cold** = first invocation after clearing the relevant cache (build dir / install cache).
- **Warm** = steady-state repeated invocation (cache populated).
- Build measured with `dist` and `docs/.vitepress/{cache,dist}` removed before each
  run, so a cache hit is not mistaken for build execution.
- Repetitions: install 5 warm + 1 cold; lint/typecheck/check/test 6 reps; build 5 reps.
- No `hyperfine` in the sandbox; the reproducible shell harness above is used instead.
- All runs on the same machine/session for consistency.

## Results (median, seconds)

| Operation | Command | Cold | Median (warm) | Min | Max | n |
|---|---|---:|---:|---:|---:|---:|
| Dependency install (warm) | `bun install --frozen-lockfile` | 0.452 | **0.006** | 0.006 | 0.010 | 5 |
| Dependency install (true cold) | `bun install --frozen-lockfile` | **0.452** | — | — | — | 1 |
| Linting | `bun run lint` | 0.011 | **0.009** | 0.008 | 0.011 | 6 |
| Type checking | `bun check --runExternalCode` | 0.857 | **0.901** | 0.847 | 0.991 | 6 |
| Complete check script | `bun run check` | 0.906 | **0.941** | 0.874 | 1.084 | 6 |
| Production build | `bun run build` | 3.953 | **4.003** | 3.817 | 4.255 | 5 |
| Tests | `bun run test` | 0.377 | **0.314** | 0.272 | 0.333 | 6 |

**Combined CI workload (warm, cache-populated):** 4.879s, 5.164s → median **≈ 5.02s**.

## Notes

- Install is network/registry-bound in this sandbox and is extremely fast against the
  npm registry; it is not the performance lever here.
- The type-check step (~0.9s) is the smallest meaningful CI step and the target of the
  tsc-rs evaluation.
- Build (~4.0s) dominates total CI time; it is unaffected by the type-checker choice.
