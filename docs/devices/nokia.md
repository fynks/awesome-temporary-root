---
title: HMD and Nokia
description: Temporary-root device reports, exact firmware builds, and module notes for HMD and Nokia phones, including loaders, statuses, and compatibility details.
---

# HMD and Nokia

HMD and Nokia devices have community DirtyFrag reports using [DFRoot](https://github.com/diabl0w/DFRoot).

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model or codename | Build or kernel / loader |
| --- | --- | --- |
| HMD Nokia 5.4 (DWRoot)<br><kbd>Tested</kbd> | DRDA_sprout / DoctorDoom (SM6115) | `00WW_3_46F` (Android 12), `4.19.157-perf` (4 KB pages)<br>Loader: [DWRoot](https://github.com/Zektopic/DWRoot); upstream reports a hardware run on a locked bootloader (`ro.boot.flash.locked=1`) with SELinux Enforcing. Its no-module DirtyFrag 4.19 port patches `crash_dump64` and `libc++.so`, then serves root on the `@dwrootd` socket as uid 0 in `u:r:shell:s0`. This is a different root model from the DFRoot rows: no KernelSU, no module, per-boot |
| HMD Nokia G22<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/14) | TA-1528 / Sunfire | `00WW_3_610_SP09`, `5.15.189-android13-8-gda0f9c88f088` (Android 14, SPL `2026-05-05`)<br>Loader: [DFRoot](https://github.com/diabl0w/DFRoot) v4.7; KernelSU 3.3.1 |

## Compatibility notes

- The HMD Nokia G22 run used DFRoot v4.7 built from `master`, with the PR 185 hook fallback.
- AshResXcue, ReZygisk, and the Block OTA module caused bootloops on this build; KernelSU Tuner lagged with ZRAM enabled.

### Upstream refresh (2026-12-27)

- Checked 2026-12-27: [DFRoot](https://github.com/diabl0w/DFRoot) remains the only loader with a documented HMD/Nokia result, and no new Nokia, HMD or licensee-model target appeared in the upstream feeds reviewed for this update.
- HMD devices that use a MediaTek `4.19`/`5.4` kernel need the DirtyFrag GKI level to be present; on `4.19` builds there is no GKI module contract, so treat any nearby row as non-transferable.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
