# tsc-rs@0.9.1 — Before/After Comparison Report

Evaluation of `tsc-rs@0.9.1` (https://github.com/pingdotgg/ts-rust/) for the
`typecheck` step of https://github.com/fynks/awesome-temporary-root.

## Environment

| Property | Value |
|---|---|
| OS | Linux 6.1.158+ x86_64 (Debian 12) |
| CPU | 2 vCPU — Intel(R) Xeon(R) @ 2.60GHz |
| RAM | 3.8 GiB |
| Bun | 1.5.0 |
| Node.js | v22.22.3 (repo pins 26 via `.nvmrc`; sandbox has 22) |
| `typescript` (repo) | 7.1.2 |
| tsc-rs implements | TypeScript 7.2.0-dev.20261208.1 |

## Methodology

- Timing: wall-clock `date +%s.%N` (seconds), median/min/max across repeated runs.
- BEFORE: existing toolchain, 5–6 reps per operation, cold + warm.
- tsc-rs comparison: **round-robin interleaved** benchmark, 12 reps each, variants run
  back-to-back within each round to cancel machine drift.
- Build re-run with cache cleared each iteration (no cache-hit masking).
- `hyperfine` not available; reproducible shell harness used instead.
- Coverage verified empirically: temporary `.ts` + `.vue` fixtures checked against both
  checkers (identical TS2322 diagnostics); `--listFiles` compared for the 7 local `.vue` SFCs.
- **Integration was rejected** (default mode < 10% threshold), so the AFTER row re-runs
  the **unchanged** toolchain to confirm baseline stability.

## Type-check comparison (the target operation)

Round-robin interleaved, 12 reps:

| Checker | Median (s) | Min (s) | Max (s) | Improvement vs `bun check` |
|---|---:|---:|---:|---:|
| `bun check --runExternalCode` (existing) | **0.8739** | 0.8628 | 0.9412 | — |
| `tsc-rs -p tsconfig.json --runExternalCode` (default) | **0.8060** | 0.7426 | 0.8389 | **+7.8%** |
| `tsc-rs -p tsconfig.json --runExternalCode --fast` | **0.7857** | 0.7229 | 0.8340 | **+10.1%** |

Two earlier independent runs (7-rep and 15-rep) confirmed the same range:
default mode **+7.5% / +7.8%**, `--fast` **+9.7% / +10.1%**. The default-mode result is
consistently **below the 10% threshold**; `--fast` only marginally reaches it.

**Why the ceiling is ~8%:** both `bun check` and `tsc-rs --runExternalCode` pay the same
non-trivial cost to spawn and drive the `@vue/content-mapper` Node plugin for the 7 `.vue`
SFCs. On this small project that external-plugin overhead dominates the check, so the
pure-compiler speed advantage of tsc-rs (a Rust port) is small relative to total wall time.
The project would need far more `.vue`/`.ts` surface for the compiler speedup to dominate.

## Full pipeline comparison (median, seconds)

| Operation | Before | After | Improvement |
|---|---:|---:|---:|
| Dependency installation | 0.006 | 0.007 | −1.7% (noise; unchanged toolchain) |
| Linting | 0.009 | 0.010 | −11% (noise; unchanged toolchain) |
| Type checking | 0.901 | 0.916 | −1.7% (unchanged toolchain) |
| Complete check | 0.941 | 0.867 | +7.9% (noise; unchanged toolchain) |
| Production build | 4.003 | 3.765 | +5.9% (noise; unchanged toolchain) |
| Tests | 0.314 | 0.285 | +9.2% (noise; unchanged toolchain) |
| **Total CI execution** | **≈5.02** | **≈4.94** | **+1.6% (noise; unchanged toolchain)** |

**Absolute / percentage time saved (integration rejected → no real change):**
Because tsc-rs default mode did not meet the 10% threshold, **no integration was applied**
and the production toolchain is byte-identical to baseline. The "After" column reflects
run-to-run variance of the unchanged toolchain, not a real improvement. The only measured
improvement is the *potential* type-check gain that was **not adopted**:

- Potential type-check saving (default mode): `0.8739 − 0.8060 = 0.0679s` (**7.8%**) — **not adopted** (< 10%).
- Potential type-check saving (`--fast`): `0.8739 − 0.7857 = 0.0882s` (**10.1%**) — **not adopted** (correctness-risk, needs separate reliability evidence).

### If integration had been adopted (hypothetical, for impact sizing)

Adopting default-mode tsc-rs in `bun run check` would have saved ≈0.068s on the check
step — ≈1.4% of total CI (≈5s). Given the build (≈3.8s) dominates CI, the type-check
step is a small lever; a sub-10% checker gain does not move total CI meaningfully.

## Additional dependency size & memory

- **Additional dependency size:** `tsc-rs@0.9.1` ships prebuilt native binaries for the
  platform (Linux x64 in this sandbox). Added ~few MB to `node_modules` (native binary +
  JS shim). Not measured precisely because the dependency was removed after evaluation;
  not a concern given rejection.
- **Peak memory:** not captured (no `/usr/bin/time -v` in sandbox; process sampling would
  add noise to a sub-second check). Both checkers operate well within the 3.8 GiB RAM budget.

## Compatibility & maintenance concerns

1. **`--runExternalCode` is mandatory.** tsc-rs will **fail** on this repo's `tsconfig.json`
   (TS18068 + TS2307 on all `.vue` imports) unless `--runExternalCode` is passed. The
   upstream README's default examples omit it. This is a non-obvious integration footgun.
2. **Version drift.** tsc-rs implements TS `7.2.0-dev.20261208.1` vs pinned `typescript@7.1.2`.
   Not an exact match; future language-feature behavior could diverge from the pinned compiler.
3. **`--fast` correctness risk.** Documented correctness limitations; requires independent
   reliability evidence before adoption — not provided by the upstream docs.
4. **Coverage is equivalent (with the flag).** Empirically confirmed: same 7 local `.vue`
   SFCs and full `.ts`/`.d.ts` graph; identical diagnostics on fixtures.
5. **No CI changes needed** (integration rejected); CI remains unchanged and green.

## Decision summary

| Criterion | Result |
|---|---|
| Handles project config? | ✅ Yes, with `--runExternalCode` |
| Type coverage preserved? | ✅ Yes (empirically equivalent) |
| Existing tests valid? | ✅ Unchanged |
| Diagnostics equivalent? | ✅ Yes on fixtures |
| Meaningful performance improvement? | ❌ Default mode **7.8%** < 10% threshold; `--fast` 10.1% but correctness-risky |
| **Integration justified?** | **❌ NO — rejected** |

## Recommendation

**Revert / do not integrate.** Leave the existing Bun-based type-check toolchain in place.

tsc-rs@0.9.1 is **technically compatible** with this repo (including the Vue
content-mapper path, once `--runExternalCode` is supplied) and produces equivalent
diagnostics. However, on this project's small surface the Vue content-mapper plugin
spawn cost dominates, capping the real-world type-check speedup at **~7.8% in default
mode** — below the 10% adoption threshold. The only mode that reaches ~10% (`--fast`)
carries known correctness limitations and requires separate reliability evidence the
task explicitly requires before enabling. The total CI impact (~1.4% even if adopted)
does not justify the added dependency, version drift, and `--runExternalCode`
integration footgun.

**Re-evaluate tsc-rs later** if the project's `.ts`/`.vue` surface grows substantially
(the compiler speed advantage scales with code volume, while the plugin-spawn cost is
roughly constant), or if upstream provides reliability evidence for `--fast`.

## Reproducibility

```bash
# Baseline (BEFORE)
bun install --frozen-lockfile
time bun run lint
time bun check --runExternalCode
time bun run check
time bun run build
time bun run test

# tsc-rs comparison (install, then measure; remove after)
bun add -d tsc-rs@0.9.1
time bunx tsc-rs -p tsconfig.json --runExternalCode
time bunx tsc-rs -p tsconfig.json --runExternalCode --fast
# Note: --runExternalCode is REQUIRED for this repo's .vue content mapping.
```

Harness scripts (not committed): `/tmp/bench_before.sh`, `/tmp/bench_typecheck.sh`,
`/tmp/bench_tc_final.sh`, `/tmp/bench_after.sh`.
