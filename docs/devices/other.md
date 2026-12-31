---
title: Other Android Brands
description: Temporary-root device reports and compatibility notes for Amazon Fire, NVIDIA Shield, Meta Quest, Meizu, PICO, Rokid Glasses, and TCL Android devices.
---

# Amazon, NVIDIA, Meta, Meizu, PICO, Rokid, and TCL

[R0rt1z2/GhostLock](https://github.com/R0rt1z2/GhostLock) maintains separate kernel branches. The [4.14 branch](https://github.com/R0rt1z2/GhostLock/tree/4.14) is the repository default and targets the Fire TV Stick 4K Max 1st Gen. Fire HD 8 12th Gen uses [5.4](https://github.com/R0rt1z2/GhostLock/tree/5.4); Fire TV Stick Lite, Fire TV Stick 3rd Gen, and Fire TV Stick 4K 1st Gen use [4.4](https://github.com/R0rt1z2/GhostLock/tree/4.4); Fire Max 11 and Fire TV Stick 4K 2nd Gen use [5.10](https://github.com/R0rt1z2/GhostLock/tree/5.10); TCL uses [5.15](https://github.com/R0rt1z2/GhostLock/tree/5.15). The Shield TV, Quest, Meizu, and Rokid devices have dedicated ports or guides.

> [!WARNING]
> The Rokid Glasses result was obtained on a unit with an unlocked bootloader (`verifiedbootstate=orange`). It does not establish temporary root on a locked bootloader. Build `1.25.012` and later contain the rt-mutex fix and are not expected to work.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Codename | Build or kernel / loader |
| --- | --- | --- |
| Amazon Fire Max 11<br><kbd>Tested</kbd> | sunstone | Fire OS 8.3.3.8 `RS8338.3339N`, `5.10`<br>Loader: [GhostLock 5.10 branch](https://github.com/R0rt1z2/GhostLock/tree/5.10). [CVE-2026-99491](https://github.com/R0rt1z2/CVE-2026-99491) also carries a `sunstone` profile for the `5.10.43-android12-9` builds |
| Fire TV Stick 4K Max (2023)<br><kbd>Tested</kbd> | karat | Fire OS 8.1.8.5 `RS8185.3891N`, `5.10`<br>Loader: [GhostLock 5.10 branch](https://github.com/R0rt1z2/GhostLock/tree/5.10) |
| Fire TV Stick 4K Max 1st Gen<br><kbd>Upstream profile</kbd> | kara | XDA thread lists supported builds, `4.14`<br>Loader: [GhostLock 4.14 branch](https://github.com/R0rt1z2/GhostLock/tree/4.14) (repository default) |
| Amazon Fire HD 8 (12th Gen)<br><kbd>Upstream profile</kbd> | raspite | 18 registered Fire OS builds, `5.4`<br>Loader: [GhostLock 5.4 branch](https://github.com/R0rt1z2/GhostLock/tree/5.4). [CVE-2026-99491](https://github.com/R0rt1z2/CVE-2026-99491) profiles 18 `5.4.86` builds for the same device, keyed on `uname -r` |
| Amazon Fire HD 10 (13th Gen)<br><kbd>Upstream profile</kbd> | tungsten | 16 registered Fire OS builds, `5.4.86` (one per `uname -r`)<br>Loader: [CVE-2026-99491 (R0rt1z2)](https://github.com/R0rt1z2/CVE-2026-99491); profiles only, no hardware run documented |
| Amazon Alexa Tablet 8 (2026)<br><kbd>Upstream profile</kbd> | roselite | `SL16SHIP2000.1389` (`6.1.157-android14-11-g22a65aa13222-ab14517476`), `SL16SHIP2003.1344` (`6.1.162-android14-11-gfb993778194b-ab15196080`), `SL16SHIP2006.1624` (`6.1.172-android14-11-g5b6e3d242716-ab15726104`)<br>Loader: [CVE-2026-99491 (R0rt1z2)](https://github.com/R0rt1z2/CVE-2026-99491); KernelSU path available on the 6.x kernels, no hardware run documented |
| Amazon Alexa Tablet 11 (2026)<br><kbd>Upstream profile</kbd> | turquoise | `SL16SHIP2000.1389` (`6.1.157`), `SL16SHIP2003.1344` (`6.1.162`), `SL16SHIP2006.1616` (`6.1.176-android14-11-g6b94274dcdf4-ab16528172`)<br>Loader: [CVE-2026-99491 (R0rt1z2)](https://github.com/R0rt1z2/CVE-2026-99491); profiles only, no hardware run documented |
| Amazon Alexa Tablet 12 (2026)<br><kbd>Upstream profile</kbd> | spinel | `SL16SHIP2006` (`6.6.143-android15-8-g170954b20ad9-ab16498190-4k`), `SL16SHIP2006.1611` (`6.6.139-android15-8-g5556e039c32f-ab15768211-4k`)<br>Loader: [CVE-2026-99491 (R0rt1z2)](https://github.com/R0rt1z2/CVE-2026-99491); profiles only, no hardware run documented |
| Fire TV Stick Lite / 3rd Gen<br><kbd>Upstream profile</kbd> | sheldon / sheldonp | XDA thread lists supported builds, `4.4`<br>Loader: [GhostLock 4.4 branch](https://github.com/R0rt1z2/GhostLock/tree/4.4) |
| Fire TV Stick 4K 1st Gen<br><kbd>Upstream profile</kbd> | mantis | XDA thread lists supported builds, `4.4`<br>Loader: [GhostLock 4.4 branch](https://github.com/R0rt1z2/GhostLock/tree/4.4) |
| TCL QM6K Pro 65-inch<br><kbd>Tested</kbd> | G08 / T653T02 | `UTT2.250416.001/AU14` (`5.15.180`), `UTT2.250416.001/AU22` / V339 (`5.15.192`)<br>Loader: [GhostLock 5.15 branch](https://github.com/R0rt1z2/GhostLock/tree/5.15) |
| NVIDIA Shield TV Pro 2019<br><kbd>Tested</kbd> | mdarcy | Shield Experience 9.2.4, `4.9.141-tegra-gb6e5605a`<br>Loader: [GhostLock NVIDIA Shield](https://github.com/cyberbalsa/GhostLock-NVIDIA-Shield-9.2.4) |
| Meta Quest 3<br><kbd>Tested</kbd> | eureka | `5.10.240-g55be3759aea4`<br>Loader: [Root My Device (Witaqua)](https://github.com/WitAqua-tools/Root-My-Device) |
| Meta Quest 3 / 3S (Adreno)<br><kbd>Tested</kbd> | eureka / panther | Pre-Aug 10, 2025 builds (`< 5115411.13420.520` / `< 117688.10380.610`)<br>Loader: [cheese](https://github.com/zhuowei/cheese) / [eureka_panther-adreno-gpu-exploit-1](https://github.com/FreeXR/eureka_panther-adreno-gpu-exploit-1) / [cheese-cake](https://github.com/sarabpal-dev/cheese-cake) (`CVE-2025-21479`) |
| Fire TV Stick 3rd Gen<br><kbd>Tested</kbd> | sheldonp / AFTSSS | Fire OS `7.7.1.7`, build `PS7717/5746` (incremental `0036408029828`)<br>Loader: [make-it-root](https://github.com/DarkDevil-937/make-it-root) (one-tap APK wrapping GhostLock; on/off root from the TV, no PC) |
| Fire TV Stick 2nd Gen<br><kbd>Tested</kbd> | tank / AFTT (MT8127) | Fire OS `5.2.9.5` builds `288.6.8.8_user_688805020` and `288.6.8.8_user_688806320`, `3.10.54+` (ARM32)<br>Loader: [ghostlock-firetv-tank](https://github.com/Anezium/ghostlock-firetv-tank) (build-guarded PC CLI; one command, no test point) |
| Meizu 20 Pro<br><kbd>Tested</kbd> | meizu_20Pro_CN (SM8550) | Flyme `12.6` / `12.7` (Android 16, SPL `2026-10-01`), `5.15.119-android13-8-gdae8b7f03305-ab1764145455`<br>Guide: [meizu20pro-temp-root](https://github.com/h5hg6vy8nt-hue/meizu20pro-temp-root) (`DirtyFrag` v1.17 deterministic and `GhostLock` probabilistic -> KernelSU 3.3.0) |
| Meizu Note 16 Pro<br><kbd>Tested</kbd> | MeizuNote16Pro / SM7635 (volcano) | Flyme 12.0.2.4A / Android 15 (SPL `2025-04-05`), `6.1.112-android14-11-maybe-dirty`<br>Loader: [Meizu-Note16Pro-TempRoot](https://github.com/AlingQ/Meizu-Note16Pro-TempRoot) (`CVE-2026-98260`; exact-kernel `uname -r` match required; per-boot temporary root, KernelSU late-load documented) |
| Meizu 21<br><kbd>Tested</kbd> | — | `GhostLock`<br>Loader: [Meizu 21 GhostLock](https://github.com/ymh001/meizu21-ghostlock-root) |
| PICO Space Pro<br><kbd>Tested</kbd> | B3110 / swan | PICO OS 6 / Android 16 (SDK 36), firmware `20261205033947` (6.4.0), `6.12.58-android16-6-maybe-dirty-4k`<br>Loader: [PicoBox](https://github.com/Dounx/pico-box) (`CVE-2026-99491` temp root + KernelSU LKM late-load via Shizuku; per-boot, no partition writes) |
| Meta Quest 3 / 3S (ROOTBEER-Lantern)<br><kbd>Experimental</kbd> | eureka / panther | Build not supplied<br>Loader: [ROOTBEER-Lantern](https://github.com/mlsplays/ROOTBEER-Lantern) (`CVE-2026-98260` timer chain; no manager handover claimed) |
| Rokid Glasses<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/28) | RG-glasses / glasses (RV101) | `1.22.009-20260710-150201`, Android 12, `5.10.209-perf-gd908d71a0404-ab1.22.009-20260710-150201` (4 KB pages)<br>Loader: [ghostlock_rv101](https://github.com/zero2005x/rokid-rv101-research) (`CVE-2026-43499`), ADB shell to UID 0 via a custom root daemon |
| Echo Show 15 (2nd gen)<br><kbd>Tested</kbd> | cypress (Amlogic T7) | Fire OS `PS75751.7809N`, `5.4.125-ab7`<br>Loader: [echo-show-15-ghostlock](https://github.com/starman2k01/echo-show-15-ghostlock) (GhostLock `CVE-2026-43499` payload, then a boot kernel module for durable root; offsets are for this build only) |
| TicWatch Pro 5<br><kbd>Tested</kbd> | dace (Mobvoi) | Android 13 / SDK 33, `5.15.144-android13-8-gc8ae98590581-ab151`, 32-bit userspace<br>Loader: [ghostlock-dace](https://github.com/SteveZMTstudios/ghostlock-dace) (GhostLock shell-domain route over Shizuku, or a DirtyFrag app-domain route; both hand off to Magisk, and upstream re-verified the shell route on 2026-11-06) |
| Xiaomi Watch 5 / 5 LTE / Watch 6 / 6 LTE<br><kbd>Experimental</kbd> | grass / grasslte / lingxi / lingxilte (`armv8l`) | Build not supplied<br>Loader: [WearDirtyFrag v1.3(4)](https://github.com/Star-ZER0/WearDirtyFrag/releases/tag/v1.3) (DirtyFrag page-cache ESP + `splice` write for 32-bit Wear OS, GKI LKM auto-match, then `ksud` from the installed KernelSU-family manager; one attempt per boot, KernelSU modules and auto soft-reboot are optional. Developer options log buffer must not be off, or the chain cannot start. A kernel match is only a rule hit, not a hardware result) |

Upstream references: [Fire Max 11 tested builds](https://xdaforums.com/t/temp-root-fire-max-11-2023-sunstone.4798590/), [Fire TV Stick 4K 2nd-gen tested builds](https://xdaforums.com/t/temp-root-fire-tv-stick-4k-2nd-gen-series-karat-mantra.4798627/), [GhostLock 4.14 kara builds](https://xdaforums.com/t/temp-root-fire-tv-stick-4k-max-1st-gen-kara.4801361/), [GhostLock 4.4 sheldon builds](https://xdaforums.com/t/temp-root-downgrade-fire-tv-stick-lite-3rd-gen-sheldon-sheldonp.4800976/), [GhostLock 4.4 mantis builds](https://xdaforums.com/t/temp-root-downgrade-fire-tv-stick-4k-1st-gen-mantis.4808520/), [GhostLock 5.15 TCL profiles](https://github.com/R0rt1z2/GhostLock/tree/5.15), [NVIDIA Shield validated target](https://github.com/cyberbalsa/GhostLock-NVIDIA-Shield-9.2.4#validated-target), [Root My Device targets](https://github.com/WitAqua-tools/Root-My-Device-Payloads/releases/latest/download/targets-v2.json), [Rokid RV101 research and firmware diff](https://github.com/zero2005x/rokid-rv101-research).

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) ships these `uname -r` profiles. They are candidates until a hardware run is reported here. Run the app's vulnerability check and stop if it fails.

| Device | Kernel (`uname -r`) |
| --- | --- |
| MEIZU 20 Pro | `5.15.41-android13-8-g8dc4c75ab7d8-ab1673212412` (Shizuku recommended) |
| MEIZU 21 Note | `5.15.119-android13-8-g6ff5097ee32a-ab1764665171` |
| MEIZU 21 / MEIZU 21 Pro | `6.1.25-android14-11-maybe-dirty` |

## Compatibility notes

- The two Fire TV one-tap entries above are single-build tools. `make-it-root` states it was tested on exactly one model (`sheldonp` / AFTSSS / Fire OS 7.7.1.7), and the Fire TV Stick 2 tool refuses any build other than the two `288.6.8.8` releases because its offsets are fixed.
- The GhostLock branches also support older Fire OS builds. The linked XDA threads list tested builds and kernels. Other R0rt1z2/GhostLock branches target different devices and kernel lines, so choose the branch for the exact target. The 4.14 branch is the repository default but does not cover 5.4 or 4.4 devices.
- The Fire HD 8 12th Gen, Fire TV Stick Lite/3rd Gen, and Fire TV Stick 4K 1st Gen rows are registered upstream profiles, not re-verified hardware runs. The 5.4 branch ships 18 exact `raspite` registry entries; the 4.4 branch builds `sheldon` by default and needs `PROJECT=mantis` for the 4K 1st Gen.
- Upstream verifies the TCL entry on a QM6K Pro 65-inch. Other T653T02 models may share the platform, but each firmware needs its own registry entry. Those two runs do not confirm them.
- The Shield port gives root to the live ADB daemon instead of installing a manager. Root survives ADB disconnects but not an ADB restart, and the included app re-runs the exploit at boot.
- Meta fixed GhostLock in Quest 3 incremental `52345320040100520` and Quest 3S incremental `3697600032300610`. Later builds are not vulnerable. IonStackQuest3's own target is incremental `52168470043600520`.
- Meta fixed Adreno GPU `CVE-2025-21479` on Quest 3 / 3S on August 10, 2025 (`>= 5115411.13420.520` / `117688.10380.610`). For bootloader unlocking (not RAM-only temporary root) on Quest 1 (`49845030443200410`) and Quest 2 (`50670960048600150` web), [QuestStack](https://github.com/starseed12345/QuestStack) pairs GhostLock with `CVE-2021-1931` ABL downgrade and factory-resets the headset.
- The Rokid RV101 run uses a device-specific GhostLock fork and a custom root daemon; manager and module compatibility are not established. It needs re-arming after each boot, takes roughly 84 to 112 seconds, and retries can panic. The bootloader was unlocked, so this is not a locked-bootloader result.
- Rokid build `1.25.012-20260901-150201` (`5.10.209-perf-g9a43350cc9ee-ab1.25.012-20260901-150201`) was checked by binary diff and vendor confirmation, not by an on-device failed-root test. Treat the patched conclusion as firmware analysis.
- The Doogee U10 (RK3562, Android 13, `5.10.168`, July 2024 patch) [failed report](https://github.com/fynks/awesome-temporary-root/issues/30) could not load a module because kprobes is disabled. DirtyInit reaches `init` but no published chain pairs it with DirtyFrag, and UniRoot bootlooped. There is no working method recorded for this device.

### Upstream refresh (2026-12-27)

- The Echo Show 15, TicWatch Pro 5 and Xiaomi Watch 5 rows extend this page beyond phones and TVs. Each is a single-build tool: the Echo Show chain adds a boot module for durable root, the TicWatch hands off to Magisk, and WearDirtyFrag starts a `libksud.so` daemon once per boot.
- [galaxy-watch-wireless-root](https://github.com/NoszonyLab/galaxy-watch-wireless-root) is listed as a port in the guide but not as a device row: its DirtyFrag stage writes a Magisk-patched boot image, which makes the end state permanent root rather than RAM-only temporary root.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege) (formerly GhostLock App) supplies the profile table above; its 2026-12-26 build only changed the DirtyWrap payload layout and sorted the profile table.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
