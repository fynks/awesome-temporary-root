---
title: ASUS
description: Temporary-root device reports and exact kernel release details for ASUS Zenfone devices, including tested builds, loaders, and compatibility notes.
---

# ASUS

ASUS Zenfone 9 builds use the dedicated [zenfone9-ghostlock](https://github.com/CKwasd/zenfone9-ghostlock) port.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model or codename | Build or kernel / loader |
| --- | --- | --- |
| ASUS Zenfone 9<br><kbd>Tested</kbd> | ASUS_AI2202 | `VA39`, `5.10.205-android12-9-00029-g3f12df86bfdb-ab11799032`<br>Loader: [zenfone9-ghostlock](https://github.com/CKwasd/zenfone9-ghostlock) |
| ASUS Zenfone 9 (Adreno path)<br><kbd>Tested</kbd> | ASUS_AI2202 | `34.0304.2004.145` (SPL `2024-07-05`), `5.10.205-android12-9-00029-g3f12df86bfdb-ab11799032`<br>Loader: [zenfone9-root](https://github.com/RamenFast/zenfone9-root) (`CVE-2025-21479` Adreno KGSL plus a perf-based physical-address leak; resolves symbols offline and patches `__do_sys_capset`, then restores kernel text) |
| ASUS Zenfone 10<br><kbd>Upstream profile</kbd> | — | `5.15.206-android13-8-00056-g3f87b8704e9e-ab15683575`<br>Loader: [LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) kernel profile; no hardware run recorded |

Upstream references: [zenfone9-ghostlock](https://github.com/CKwasd/zenfone9-ghostlock), [zenfone9-root verified target](https://github.com/RamenFast/zenfone9-root#readme), [LSPrivilege profiles](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md).

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) ships these `uname -r` profiles. They are candidates until a hardware run is reported here. Run the app's vulnerability check and stop if it fails.

| Device | Kernel (`uname -r`) |
| --- | --- |
| Zenfone 11 Ultra | `6.1.162-android14-11-gce140c0e5bf5-ab15450923` |

## Compatibility notes

- Both Zenfone 9 rows name the same kernel release but use different bugs: `5.10.205` is vulnerable to GhostLock and to Adreno `CVE-2025-21479`. The Adreno path writes kernel text and restores it, so a crash mid-run is a harder failure than a GhostLock race loss.
- The Zenfone 10 row is an upstream kernel profile only.

### Upstream refresh (2026-12-22)

- Checked 2026-12-22: `zenfone9-ghostlock` remains the only ASUS-specific port with a documented build, and no new ASUS target appeared in the upstream feeds reviewed here (Root My Device, RootMyVivo, Shark-en, LSPrivilege, Chillet's Laboratory, DirtyFrag). The LSPrivilege profile table above stays the only multi-build candidate for ASUS hardware.
- ROG Phone and Zenfone 10/11/12 builds are not documented here. A missing row means no exact-build result was found, not that the kernel is patched.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
