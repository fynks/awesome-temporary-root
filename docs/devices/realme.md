---
title: Realme
description: Temporary-root device reports, exact firmware builds, and compatibility notes for Realme phones, including tested loaders and status details.
---

# Realme

Realme devices use dedicated GhostLock ports or DirtyFrag loaders matched to the device kernel.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model | Build or kernel / loader |
| --- | --- | --- |
| Realme RMX6699<br><kbd>Tested</kbd> | RMX6699 (SM8750) | Android 17 / realme UI 17, `RMX6699_17.0.0.111(CN01)`, `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k` (4 KB)<br>Loader: [cve-2026-64560-rmx6699](https://github.com/totsiaw/cve-2026-64560-rmx6699) (`CVE-2026-64560`; Shizuku shell required, KernelSU components not bundled; race can panic; upstream fix in `6.6.147`) |
| Realme RMX6699 (Chillet's Laboratory, 6.6.66)<br><kbd>Unverified candidate</kbd> | RMX6699 | realme UI `16.0.0.263`, build `AP3A.240617.008`, `6.6.66-android15-8-g29d86c5fc9dd-abogki428889875-4k` (image derived from a device dump; upstream marks the profile untested)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) |
| Realme GT8 Pro / Neo8 (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | RMX5200 / RMX8899 | GT8 Pro (ColorOS 17): `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`; Neo8 (ColorOS 16/17): `6.12.38-android16-5-g844001fb8721-ab14552068-4k`, `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); upstream profiles only. |
| Realme GT8 / GT7 Pro (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | RMX6699 / RMX5010 | ColorOS 17; `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); upstream profiles only. GT8 and GT7 Pro are separate device records sharing a profile kernel string; no cross-model verification implied. |
| Realme 15 Pro 5G<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/49) | RMX5101 / RE60B4L1 | `RMX5101_17.0.0.100(EX01)` (`RMX5101_11.F.10_2100_202611041505`), Android 17 / ColorOS 17, SPL `2026-11-01`, `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k` (4 KB)<br>Loader: [Shark-en 2.5.7](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.5.7) (`CVE-2026-98260`) over Shizuku + KernelSU late-load; manager KernelSU `3.3.1 (32680-5)` LKM / Jailbreak mode |
| Realme 15 Pro 5G (Shark-en)<br><kbd>Tested</kbd> | RMX5101 | ColorOS 17, `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k`<br>Loader: [Shark-en 2.5.16](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.5.16) (`CVE-2026-98260`); upstream reports 3/3 cold-boot runs, separate from the 2.5.7 user report above. |
| Realme GT Neo<br><kbd>Experimental</kbd> | RMX3031 (MT6893) | `4.14.186+`<br>Loader: [ghostlock-RMX3031](https://github.com/rubnet/ghostlock-RMX3031) (stage-1 GhostLock port for the MediaTek 4.14 kernel) |
| Realme GT 7T<br><kbd>Tested</kbd> | RMX5085 | `RE6090L1`, `6.6.118-android15-8`<br>Loader: [ghostlock-rmx5085](https://github.com/Nixbones/ghostlock-rmx5085); manager ReSukiSU |
| Realme GT5<br><kbd>Tested</kbd> | RMX3823 | `5.15.197-android13-8-o-01214-gbee5b6ef6244`<br>Loader: [橘子提权](https://github.com/wmdhs12138/CVE-2026-99235-vivo-5.15.197) (`CVE-2026-99235` and `CVE-2026-97935`; upstream records `97935` verified on device) |
| Realme Note 50<br><kbd>User Reported</kbd><br>[Source](https://www.reddit.com/r/Magisk/comments/1xu5qqg/success_i_have_my_realme_note_50_rmx3834export/) | RMX3834export / RE5C9F | Android 15; fingerprint `realme/RMX3834/RE5C9F:15/AP3A.240905.015.A2/T.R4T2.1784276895:user/release-keys`; security patch `2026-07-01`; `5.15.189-android13-8-g746e08b68bca-ab1`<br>KernelSU LKM `v3.3.1 (32680-5)`; SELinux Enforcing; Seccomp Filter<br>Loader: DirtyFrag (CVE-2026-43284); loader app version unknown |
| Realme 6 Pro (RMX2063)<br><kbd>Tested</kbd><br>[Source](https://github.com/krant0r/rmx2063-temp-root) | RMX2063 / RMX2063RU (SM7125) | Android 11, `RMX2063RU_11_C.23_1230_202204141952-004` (`RMX2063_11_C.23`, SPL `2022-04-05`), `4.14.180`<br>Loader: [rmx2063-temp-root](https://github.com/krant0r/rmx2063-temp-root) (GhostLock/IonStack port with a KGSL disclosure and an OPPO anti-root monitor bypass; RAM-only) |

Additional Realme ports:

- [cve-2026-64560-rmx6699](https://github.com/totsiaw/cve-2026-64560-rmx6699) is the `CVE-2026-64560` entry, a separate POSIX CPU timer use-after-free from `CVE-2026-98260`.
- [ghostlock-RMX3031](https://github.com/rubnet/ghostlock-RMX3031) targets a MediaTek `4.14` kernel and is marked stage-1 only upstream.

Upstream reference: [ghostlock-rmx5085](https://github.com/Nixbones/ghostlock-rmx5085).

## Compatibility notes

- The Realme 15 Pro 5G entry is a user report. It reached `uid=0(root)` on the first attempt (`exploit exit=0`), unloaded `oplus_secure_guard_new`, and ended with SELinux Enforcing. Re-rooting after a full reboot worked through Shark-en's `Verify / root again` button; root itself is still lost on reboot. The build shares the full `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k` kernel string with the POCO X8 Pro (`klee`) reports on the Xiaomi page; that is a shared kernel, not cross-model verification.
- The Realme Note 50 entry is a user report. The DirtyFrag app version is unknown.
- A post-OTA follow-up reports Android 16 (36), manager `v3.4.2-spoofed (33355-5)`, Tracepoint hook mode, Hybrid Mount `6.2.6-rc.4`, SuSFS `v2.3.0 (GKI)`, and Zygisk Next `1.5.2 (864-a4a72ce-release)`. The exact post-OTA build is not confirmed. Treat it as separate from the Android 15 row.
- [Shark-en](https://github.com/kpgc10kai/Shark-en) ([upstream binaries](https://github.com/Yunnijian/Shark-Releases)) lists `CVE-2026-98260` chains (`6.6.118`, `6.12.38`, `6.12.58`, `6.12.69`, `6.18.21`) for selected Realme kernels alongside OnePlus and OPPO.

### Upstream refresh (2026-12-27)

- The Realme 6 Pro row is a from-scratch GhostLock/IonStack port on a `4.14.180` vendor kernel, with a KGSL disclosure and an OPPO anti-root monitor bypass. It is RAM-only and needs a reboot between repeated runs.
- [uhidroot](https://github.com/aapplle/uhidroot) v1.4.2 lists realme GT 8 Pro (`RMX5200`, `6.12.23-g13404bb4d51d`) as a prerelease on-device run and realme GT7 Pro (`RMX5010`) as offline-calibrated only. Neither is added as a device row here because the repository labels the GT 8 Pro result as a prerelease report.
- [Shark-en](https://github.com/kpgc10kai/Shark-en) 2.6.10 moved to a profile-based policy and no longer accepts new device families, so realme targets outside OnePlus 12/13/15/16 and Find X9 Ultra will not gain kernels.

Related ColorOS / OPlus pages: [OnePlus](./oneplus.md), [OPPO](./oppo.md). Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
