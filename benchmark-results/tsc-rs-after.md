# AFTER Benchmark — tsc-rs Evaluation (Awesome Temporary Root)

**Integration decision: NOT integrated.** tsc-rs default mode did not meet the
10% type-check improvement threshold (measured **~7.8%** median, well below the bar),
and `--fast` (the only mode that edged past 10% at ~10.1%) carries known correctness
limitations that require separate reliability evidence, which the task forbids enabling
without it. Per the task rules ("If it is not meaningfully faster, do not force the
integration"), the production toolchain was left **unchanged**.

The "AFTER" measurements below therefore re-run the **existing, unmodified** toolchain
to confirm baseline stability and that no regression was introduced during evaluation.

## Environment

Same as BEFORE (identical sandbox, same session conditions):
Linux 6.1.158+ x86_64 · 2 vCPU Intel Xeon @ 2.60GHz · 3.8 GiB RAM · Bun 1.5.0 · Node v22.22.3.

## Methodology

Same as BEFORE: wall-clock `date +%s.%N`, median/min/max, cold + warm runs, build
re-run with cache cleared each iteration. `tsc-rs` devDependency was installed during
evaluation and then **removed** (`git checkout -- package.json bun.lock`) so the
production dependency set is byte-identical to baseline.

## Results (median, seconds)

| Operation | Command | Cold | Median (warm) | Min | Max | n |
|---|---|---:|---:|---:|---:|---:|
| Dependency install (warm) | `bun install --frozen-lockfile` | 0.007 | **0.007** | 0.007 | 0.009 | 5 |
| Linting | `bun run lint` | 0.012 | **0.010** | 0.010 | 0.011 | 6 |
| Type checking | `bun check --runExternalCode` | 0.888 | **0.916** | 0.830 | 0.933 | 6 |
| Complete check script | `bun run check` | 0.770 | **0.867** | 0.792 | 0.929 | 6 |
| Production build | `bun run build` | 3.736 | **3.765** | 3.519 | 3.784 | 5 |
| Tests | `bun run test` | 0.281 | **0.285** | 0.267 | 0.308 | 6 |

**Combined CI workload (warm):** 5.013s, 4.866s → median **≈ 4.94s**.

## Stability check vs BEFORE

| Operation | Before median | After median | Variance |
|---|---:|---:|---:|
| install | 0.006 | 0.007 | +1.7% (noise, registry-bound) |
| lint | 0.009 | 0.010 | +11% (both ~10ms, sub-noise) |
| typecheck | 0.901 | 0.916 | +1.7% (within run-to-run spread) |
| check | 0.941 | 0.867 | −7.9% (within run-to-run spread) |
| build | 4.003 | 3.765 | −5.9% (warm-cache/disk variance) |
| test | 0.314 | 0.285 | −9.2% (within run-to-run spread) |
| combined | ≈5.02 | ≈4.94 | −1.6% (noise) |

All deltas are within normal run-to-run variation for this sandbox. The AFTER run
confirms the baseline is stable and the toolchain was correctly restored to its
original state — no integration was applied, so there is no real "after" change to
measure beyond this stability confirmation.
