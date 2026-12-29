---
title: Google Pixel
description: Temporary-root device reports, exact firmware builds, and KMI details for Google Pixel phones and tablets.
---

# Google Pixel

[Root My Pixel](https://github.com/alex193a/Root-My-Pixel) covers most rows and requires Shizuku. [LSPromise](https://github.com/LSPosed/LSPromise) adds a no-Shizuku Android 17 chain (`CVE-2026-49881` + `CVE-2026-43284` DirtyFrag), tested on Pixel 10. [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) covers the rest, keyed on the exact release and page size:

- Android 17 `6.1.162` — Pixel 6 through 10a
- November 2026 `6.1.172` (`CP4A.261105.040.A1`) — Pixel 6a through 10a
- December 2026 `6.1.172` (`CP4A.261205.008.B2`) — fourteen 6.1 GKI devices; Pixel 10a ships its own `.B4` kernel
- December 2026 `6.12.81` — `CP4A.261205.008.B3` for Pixel 10, `.B2` for Pixel 11
- Pixel 10 Pro November 2026 `6.12.81`, Pixel 10 `6.6.127`, Pixel 11 October `6.12.69`
- Pixel 11 November `6.12.81` — 4 KB and 16 KB (`CP4A.261105.040.D1`)

Each loader matches builds exactly, so an OTA changes the target.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Model / status | Supported build | KMI |
| --- | --- | --- |
| Pixel 11, 11 Pro, 11 Pro XL<br><kbd>Tested</kbd> | `CD1A.260618.001.C2` through `CD1A.261005.003.B1` (six upstream builds) | `android16-6.12` |
| Pixel 11 Pro Fold<br><kbd>Tested</kbd> | `CD1A.260618.001.C3` through `CD1A.261005.003.B1` (six upstream builds) | `android16-6.12` |
| Pixel 10, 10 Pro, 10 Pro Fold<br><kbd>Tested</kbd> | `CP2A.260705.006` through `CP2A.260805.005` (upstream lists 35/30 builds by model) | `android15-6.6` |
| Pixel 10 Pro (CVE-2026-64560 research)<br><kbd>Experimental</kbd> | `blazer`, `CP2A.260705.006`, `6.6.118-android15-8-g53e6e091166e-ab15266607-4k` (4 KB)<br>[NebuSec PoC](https://github.com/NebuSec/CyberMeowfia/tree/main/security-research/Ndays/Android-CVE-2026-64560) reports a root shell with SELinux disabled; not a KernelSU loader. | `android15-6.6` |
| Pixel 10 (LSPromise)<br><kbd>Tested</kbd> | Android 17 initial release (pre-`2026-09-01` SPL)<br>Loader: [LSPromise](https://github.com/LSPosed/LSPromise) (`CVE-2026-49881` + DirtyFrag `CVE-2026-43284`); KernelSU | `android15-6.6` / `android16-6.12` |
| Pixel 10 Pro (Chillet's Laboratory)<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/26) | `blazer`, global; Android 17, November 2026 SPL, 4 KB pages; reporter gave no build or `uname -r` (upstream November profile: `CP4A.261105.040.A1`, `6.12.81-android16-6-g4a1a020d156e-ab16388316-4k`, upstream hardware run documented; see the November row below)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `0.40` beta; KernelSU-Next `33355-5` | `android16-6.12` (upstream) |
| Pixel 10 Pro XL<br><kbd>Tested</kbd> | `CP2A.260705.006`, `CP2A.260805.005` | `android15-6.6` |
| Pixel 10a<br><kbd>Tested</kbd> | `CP2A.260705.006`, `CP2A.260805.005` | `android14-6.1` |
| Pixel 10 Pro (Chillet's Laboratory, November 2026)<br><kbd>Tested</kbd> | `blazer`, `CP4A.261105.040.A1`, `6.12.81-android16-6-g4a1a020d156e-ab16388316` (SPL `2026-11-05`, 4 KB pages; upstream documents a hardware run on this build)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `6.12.81` 4 KB profile | `android16-6.12` |
| Pixel 10a (Chillet's Laboratory)<br><kbd>Tested</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/47) | `stallion`, US/unlocked (`google/stallion/stallion`); `CP3A.261005.005`, `6.1.162-android14-11-g9dd05ae3a1de-ab16261587` (Android 17, SPL `2026-10-05`, 4 KB pages; upstream documents the hardware run on 2026-11-28)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `0.41` (beta-test branch); KernelSU `3.3.1` (`32680-5`, Custom) late-loaded LKM; CVE-2026-98260; manager reported `Working [Jailbreak mode]` | `android14-6.1` |
| Pixel 9, 9a<br><kbd>Tested</kbd> | `CP2A.260705.006` through `CP2A.260805.005`; Pixel 9 also `AD1A.240905.004` | `android14-6.1` |
| Pixel 9 (Chillet's Laboratory)<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/52) | `tokay_beta`, `DP11.261030.003` (Android 17 QPR3 Beta 4, SPL `2026-10-05`), `6.1.176-android14-11-g6d8630162a37-ab16707926` (4 KB pages)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) custom `.conf` with offsets extracted from `boot.img` (push to `/data/local/tmp`, then prepare the binary in the app); SukiSU late-loaded | `android14-6.1` |
| Pixel 9 Pro, 9 Pro XL, 9 Pro Fold<br><kbd>Tested</kbd> | `CP2A.260705.006` | `android14-6.1` |
| Pixel 8, 8 Pro<br><kbd>Tested</kbd> | `CP2A.260705.006` through `CP2A.260805.005` | `android14-6.1` |
| Pixel 8a<br><kbd>Tested</kbd> | `CP2A.260805.005` | `android14-6.1` |
| Pixel 7, 7 Pro<br><kbd>Tested</kbd> | `CP2A.260705.006`; Pixel 7 also `BP2A.250705.008` | `android14-6.1` |
| Pixel 7a<br><kbd>Tested</kbd> | `CP2A.260705.006` | `android14-6.1` |
| Pixel 7a (Chillet's Laboratory)<br><kbd>Tested</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/19) | `CP3A.261005.002.A1`, `6.1.162-android14-11-g9dd05ae3a1de-ab16261587` (Android 17, SPL `2026-10-26` as reported; upstream lists factory SPL `2026-10-05` and documents a hardware run on this build, 4 KB pages)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `timer-p7a` beta; SukiSU Ultra `41100-6`; CVE-2026-98260 | `android14-6.1` |
| Pixel 7a (Chillet's Laboratory, November 2026)<br><kbd>Tested</kbd> | `CP4A.261105.040.A1`, `6.1.172-android14-11-g8d0115b07367-ab16385437` (SPL `2026-11-05`, 4 KB pages; hardware run 2026-11-16)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `6.1.172` 4K profile | `android14-6.1` |
| Pixel 9a (Chillet's Laboratory)<br><kbd>Tested</kbd> | `CP3A.261005.005`, `6.1.162-android14-11-g9dd05ae3a1de-ab16261587` (4 KB pages; 16 KB images use the `-16k` profile)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `timer-p7a` beta; CVE-2026-98260 | `android14-6.1` |
| Pixel 6, 6 Pro<br><kbd>Tested</kbd> | `CP2A.260705.006` | `android14-6.1` |
| Pixel 4 XL<br><kbd>Tested</kbd> | `coral`, Android 13, `4.14.276`<br>Loader: [pixel4xl-cve143204](https://github.com/xkou/pixel4xl-cve143204) (`CVE-2026-143204` root shell; the author says the run was verified twice. No GKI KMI on this kernel) | not supplied |
| Pixel 6a<br><kbd>Tested</kbd> | `CP2A.260705.006`, `CP1A.260405.005` | `android14-6.1` |
| Pixel Fold<br><kbd>Tested</kbd> | `CP2A.260605.012`, `CP2A.260705.006` | `android14-6.1` |
| Pixel Tablet<br><kbd>Tested</kbd> | `BP1A.250405.007`, `CP2A.260705.006` | `android14-6.1` |
| Pixel 6a (Chillet's Laboratory, December 2026)<br><kbd>Tested</kbd> | `CP4A.261205.008.B2`, `6.1.172-android14-11-g685790ab5382-ab16614533` (SPL `2026-12-05`, 4 KB pages; hardware run 2026-12-04 on the kernel shared by the fourteen 6.1 GKI devices)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) `6.1.172` 4K profile; 16 KB devices use the `...-16k` profile | `android14-6.1` |
| Pixel 7, 7 Pro, 7a, 8, 8 Pro, 8a, 9, 9 Pro, 9 Pro XL, 9a, 9 Pro Fold, Fold, Tablet (Chillet's Laboratory, December 2026)<br><kbd>Experimental</kbd> | `CP4A.261205.008.B2`, `6.1.172-android14-11-g685790ab5382-ab16614533` (same binary as the Pixel 6a row; upstream boots both page sizes in QEMU only)<br>Loader: Chillet's Laboratory `6.1.172` 4K and 16 KB profiles | `android14-6.1` |
| Pixel 10a (Chillet's Laboratory, December 2026)<br><kbd>Experimental</kbd> | `stallion`, `CP4A.261205.008.B4`, `6.1.172-android14-11-g7275f8d02a81-ab16585500` (a separate kernel from the shared `.B2` build; QEMU only)<br>Loader: Chillet's Laboratory `6.1.172` 4K and 16 KB profiles | `android14-6.1` |
| Pixel 10 Pro (Chillet's Laboratory, December 2026)<br><kbd>Tested</kbd> | `blazer`, `CP4A.261205.008.B3`, `6.12.81-android16-6-ge0dafbce8d5c-ab16588451` (SPL `2026-12-05`, 4 KB pages; hardware run 2026-12-04)<br>Loader: Chillet's Laboratory `6.12.81` 4K profile | `android16-6.12` |
| Pixel 10, 10 Pro XL, 10 Pro Fold (Chillet's Laboratory, December 2026)<br><kbd>Experimental</kbd> | `CP4A.261205.008.B3`, `6.12.81-android16-6-ge0dafbce8d5c-ab16588451` (all four factory images share this kernel; QEMU only)<br>Loader: Chillet's Laboratory `6.12.81` 4K and 16 KB profiles | `android16-6.12` |
| Pixel 11, 11 Pro, 11 Pro XL, 11 Pro Fold (Chillet's Laboratory, December 2026)<br><kbd>Experimental</kbd> | `CP4A.261205.008.B2`, `6.12.81-android16-6-gda51e9e59a3c-ab16583845` (both page sizes booted in QEMU only)<br>Loader: Chillet's Laboratory `6.12.81` 4K and 16 KB profiles | `android16-6.12` |

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) also carries Pixel kernels. These are candidates: the app ships a profile, and no hardware run is recorded here or upstream (checked 2026-12-27).

| Device | Kernel (`uname -r`) |
| --- | --- |
| Pixel 6 | `6.1.145-android14-11-gfa1d6308d1fe-ab14691759` |
| Pixel 7, Pixel 9a | `6.1.157-android14-11-gbd23337e42e7-ab14791245` |
| Pixel 9 Pro, 9 Pro Fold | `6.1.162-android14-11-g752d9c17787d-ab15574904` |
| Pixel 9a | `6.1.162-android14-11-g5e8b0cffebd1-ab15202165` |

Upstream reference: [Root My Pixel supported devices](https://github.com/alex193a/Root-My-Pixel#supported-devices--build-profiles), [Chillet's Laboratory supported devices](https://github.com/MVN123123123123123/chillets-laboratory/blob/main/docs/supported-devices.md).

## Compatibility notes

Root My Pixel build matrix checked **2026-12-27**. Pixel 9 Pro (`caiman`), 9 Pro XL (`komodo`), and 9 Pro Fold (`comet`) on `CP2A.260705.006` use `android14-6.1` (upstream kernel prefix `6.1.157-android14-11`, full release not supplied in the matrix), not `android15-6.1`. The same matrix now spans Pixel 11 builds through `CD1A.261005.003.B1`, Pixel 10 builds through `CP2A.260805.005`, and lists newer Pixel 10/11 `CP4A` builds as patched for Chillet's GhostLock path. [Root My Pixel v2.0-pre](https://github.com/alex193a/Root-My-Pixel/releases/tag/v2.0-pre) separately ships standalone `CVE-2026-98260` timer payloads for some of those builds; that pre-release has no hardware runs and does not change those QEMU/patch classifications. Build counts and payload availability are upstream claims.

- Root My Pixel reports the exploit is unreliable. Many users needed more than 20 attempts, and a failed attempt can reboot the phone.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege) also has Pixel 6, 7, 9a, 9 Pro, and 9 Pro Fold profiles, but those are candidates, not confirmed targets.
- Chillet's Laboratory selects a `conf/` profile from the full kernel release and the userspace page size, so the 4 KB and 16 KB builds of `6.1.162` need different profiles. The Pixel 7a report used the 4 KB profile.
- The December 2026 upstream release adds `6.1.172` hardware runs for Pixel 6a (2026-12-04) and Pixel 10 Pro (`6.12.81`, 2026-12-04); every other December row (Pixel 7 through 9 Pro Fold, Pixel 10a `.B4`, Pixel 10/10 Pro XL/10 Pro Fold and the Pixel 11 series) is a QEMU check of the factory `Image`, not a hardware run. Pixel 10a (`stallion`) ships its own `CP4A.261205.008.B4` kernel (`6.1.172-android14-11-g7275f8d02a81-ab16585500`), so do not reuse the shared `.B2` profile on it.
- Upstream hardware runs cover Pixel 7a and 9a on `6.1.162`, and Pixel 10a on the same `6.1.162` build (2026-11-28); Pixel 6a and Pixel 10 Pro on `CP3A.261005.005` are `tested, flinky`, and other rows are byte-identical QEMU checks, not hardware runs. The `6.1.172` release adds a Pixel 7a hardware run (2026-11-16), and `6.12.81` adds one for Pixel 10 Pro on `CP4A.261105.040.A1`. Pixel 10 Pro `6.12.81`, Pixel 10 `6.6.127`, and Pixel 11 `6.12.69`/`6.12.81` (4 KB and 16 KB; `6.12.81-android16-6-gf5369e7496cb-ab16467452` on `CP4A.261105.040.D1`) are QEMU-only. A 2026-11-22 Pixel 8 Pro `husky` run reached a root shell but missed every fake-credential stage; the fix has only a syntax/QEMU check, so no new tested row.
- The reporter ran with auto-root at BFU: apps and services started after the first unlock can consume enough CPU to make the race fail. The same device passed with KernelSU and KernelSU-Next before the switch to SukiSU Nova (formerly SukiSU Ultra).
- The Pixel 10 Pro November 2026 result comes from an [XDA report](https://xdaforums.com/t/how-to-use-new-temporary-root-timer-root.4807360/post-90821599): the user sideloaded the November OTA and rooted with the beta config, but gave no firmware string or `uname -r`. It is separate from the QEMU-only `6.12.81` upstream profile, and the same background-load failure rate applies.
- The [Pixel 10a (`stallion`) Chillet's Laboratory report](https://github.com/fynks/awesome-temporary-root/issues/47) reached a root shell and late-loaded the KernelSU `3.3.1` (`32680-5`, Custom) LKM on `CP3A.261005.005` with `0.41` from the `beta-test` branch. Its manager showed `Working [Jailbreak mode]`, with a [linked screenshot](https://github.com/MVN123123123123123/MVN123123123123123/releases/download/evidence-preview-20261128/preview.webp) as evidence. The reporter notes that SELinux Enforcing and seccomp Filter in the capture are a recorded effect; an `adb` check should report permissive with seccomp `0`. Treat it as one user report on that exact build, not verification of other Pixel 10a builds.
- The [Pixel 9 (`tokay_beta`) Chillet's Laboratory report](https://github.com/fynks/awesome-temporary-root/issues/52) used a custom `.conf` for `6.1.176-android14-11-g6d8630162a37-ab16707926` with offsets extracted from `boot.img`, pushed to `/data/local/tmp` before preparing the binary in the app. The reporter waits five minutes after reboot and usually succeeds on the first try; a failed attempt does not panic the kernel, and a retry without rebooting can reach root but is not recommended. SukiSU is late-loaded and modules work; some Zygisk and SUSFS combinations, plus SELinux permissive without KernelSU, break Play Integrity while the full flow leaves it unaffected. Treat it as one user report on that beta build, not verification of other Pixel 9 builds.
- Chillet's Laboratory (formerly TimerRoot) is a fork of [osamaassolimany-ui/TimerRoot](https://github.com/osamaassolimany-ui/TimerRoot). Its rolling `timer-p7a` beta assets were refreshed 2026-11-24; `v0.40` was a build label.
- [LSPromise](https://github.com/LSPosed/LSPromise) chains `CVE-2026-49881` (Telecom `InCallController` logic bug, fixed in Android SPL `2026-09-01`) into `CVE-2026-43284` (DirtyFrag) from an unprivileged app; upstream confirms Pixel 10 Android 17 initial release and notes Pixel 6a (`6.1.xxx-android14`) fails.

### Upstream refresh (2026-12-28)

- [Root My Pixel v2.0-pre](https://github.com/alex193a/Root-My-Pixel/releases/tag/v2.0-pre) (2026-12-26, prerelease) adds standalone `CVE-2026-98260` timer payloads for `husky` `CP3A.261005.005`; `tokay`/`caiman`/`komodo`/`comet`/`tegu` `CP4A.261205.008.B2`; `stallion` `.B4`; `frankel`/`blazer`/`mustang`/`rango` `.B3`; and `cubs`/`grizzly`/`kodiak`/`yogi` `.A2`/`.B2`. It also switches the root manager to KernelSU Next. Upstream explicitly calls this a test build, not a stable release, and asks for device reports; no hardware runs are documented, so these payloads are not new `Tested` rows and do not overturn Chillet's QEMU-only or GhostLock-patched labels.

### Upstream refresh (2026-12-27)

- [MuraByte](https://github.com/murordev/MuraByte) is a Pixel-first one-tap app that bundles 218 `uname -r` profiles plus Shizuku and KernelSU in one APK, and also lists Samsung, OnePlus, OPPO, realme, Xiaomi, vivo and HONOR builds. Its profile match checks page size and, on dirty/Samsung builds, device identity. Treat its extra-brand profiles as candidates. 2026-12-26 added Nothing Phone (3a) / (3a) Pro on `6.1.172-android14-11-g4538f521463f-ab16467005`.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege) added a Pixel 6 profile (`6.1.145-android14-11-gfa1d6308d1fe-ab14691759`). Its 2026-12-26 build sorts the profile table by kernel version, shrinks the DirtyWrap init payload path fields from 512 to 256 bytes so the 1008-byte payload fits the 1416-byte libbase code cave on Android 16, and marks Shizuku as recommended with `recommend_shizuku = 1`. Still no hardware run on Pixel hardware.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
