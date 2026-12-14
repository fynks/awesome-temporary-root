---
title: OnePlus
description: Temporary-root device reports, exact firmware builds, and compatibility notes for OnePlus phones and tablets.
---

# OnePlus

[ghostlock-oneplus](https://github.com/JoinChang/ghostlock-oneplus) is the main loader for OnePlus builds, paired with [Anchor](https://github.com/byemaxx/ghostlock-anchor) on supported OnePlus 13 kernels. The OnePlus Pad 3 uses a dedicated [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) build, while [Shark](https://github.com/kpgc10kai/Shark) and per-device `CVE-2026-98260` ports cover selected ColorOS `6.6`, `6.12`, and `6.18` kernels.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model | Build or kernel / loader |
| --- | --- | --- |
| OnePlus 12 (Shark-en)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/ports/op12-61157/README.md) | CPH2573 (India) | `CPH2573_17.0.0.100(EX01)` (ColorOS 17, SPL `2026-11-01`), `6.1.157-android14-11-o-g3d5d51510424`<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); upstream reports 3/3 clean-boot verification and KernelSU late-load (run version not supplied). Earlier failed experiments remain in the port log. |
| OnePlus 12 CN (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PJD110 | ColorOS 17, `6.1.157-android14-11-o-ge6e1b4945763`; full firmware build and page size not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); mapped in 2.5.25 from matching profile data, separate 3/3 hardware verification pending. |
| OnePlus 13 (Shark-en)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/ports/op13-66118/README.md) | CPH2649 (India) / OP5D55L1 | `CPH2649_17.0.0.102(EX01)` (ColorOS 17 / Android 17, SPL `2026-10-01`), `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k`<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); stock-device run on 2026-11-27 (loader version not supplied) reached `uid=0(root)` / `u:r:ksu:s0` with KernelSU and SELinux Enforcing. |
| OnePlus 13 CN (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PJZ110 | ColorOS 17, `6.6.118-android15-8-gb1422e39c313-abogki552867473-4k`; full firmware build not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); profile available, 3/3 hardware verification pending. |
| OnePlus 13T (CN)<br><kbd>Upstream profile</kbd> | PKX110 | `6.6.118-android15-8-gb1422e39c313-abogki552867473-4k` (17.0.1.201 per upstream)<br>Loader: [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260) (`CVE-2026-98260` timer LPE; listed in supported kernel table) |
| OnePlus 15 (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PLK110 / CPH2745 / CPH2747 (GLO/EU) | ColorOS 17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`, `6.12.58-android16-6-g925a103d123c-ab15898589-4k`; full firmware builds not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); upstream lists these profiles with 3/3 verification pending, not a hardware result for every model/kernel combination. |
| OnePlus 16 (Shark-en, third kernel)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PYB110 | ColorOS 17; `6.18.21-android17-5-g5489049a8442-ab16881216-4k`<br>Loader: [Shark-en 2.6.0](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.6.0) (`CVE-2026-98260`); upstream reports 3/3 and marks this profile stable. This is distinct from the two 3/3-pending kernel profiles below. |
| OnePlus 16 (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PYB110 | ColorOS 17; `6.18.21-android17-5-gf957accaf563-ab15926176-4k`, `6.18.21-android17-5-g7fcbffcad3e1-ab16353812-4k`; full firmware builds not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); these profiles remain 3/3-pending in this loader. |
| OnePlus Ace 7 / Ace 7 Pro / Ace 6 Ultra (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | PYF110 / PMS110 / PMB110 | ColorOS 17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`<br>Loader: [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto) (`CVE-2026-98260`); profile table does not claim hardware testing for these combinations. |
| OnePlus Pad 3 Pro (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | OPD2513 | ColorOS 16/17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`, `6.12.58-android16-6-g7704a1ae279b-ab15213644-4k`<br>Loader: Shark-Moto; upstream profile only. |
| OnePlus Pad Go 2 (Shark-en)<br><kbd>Experimental</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | OPD2504 | ColorOS 16 / Android 16, `6.1.157-android14-11-o-g0d62917f9b14`; full firmware build and page size not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); experimental 1/3 result in test build 9026, not stable support. |
| OnePlus Ace 5 (Shark-en)<br><kbd>Tested</kbd> | PKG110 | ColorOS `PKG110_17.0.0.105`, `6.1.157-android14-11-o-g7cdd565ce1ed`<br>Loader: [Shark-en 2.5.7](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.5.7); upstream reports three cold-boot runs with KernelSU 3.3.1 and Wireless ADB. |
| OnePlus 13R (Shark-en)<br><kbd>Tested</kbd> | CPH2691 | ColorOS `CPH2691_17.0.0.105`, `6.1.157-android14-11-o-gaf313efe1149`<br>Loader: [Shark-en 2.5.7](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.5.7); upstream reports three cold-boot runs with KernelSU 3.3.1. |
| OnePlus 16, 15, 15T, Ace 6T / Ace 6 / Ace 5 Pro, Ace 7 / Ace 7 Pro, Ace 6 Ultra, Pad 2 Pro / 3 Pro<br><kbd>Tested</kbd> | PYB110, PLK110, PLZ110, PLR110, PLQ110, PKR110, PYF110, PMS110, PMB110, OPD2413, OPD2513 | ColorOS 16 / 17 builds on `6.6.118`, `6.12.38`, `6.12.58`, `6.12.69`, and `6.18.21` chains<br>Loader: [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto) (`CVE-2026-98260` one-tap app; manager switching across KernelSU, KernelSU-Next, BakaSU, SukiSU Ultra, and FinaSU) |
| OnePlus Ace 6T<br><kbd>Tested</kbd> | PLR110 | `6.12.38-android16-5-g8c67d4274c0a-ab14275539-4k` (ColorOS 16.0.2.403), `6.12.38-android16-5-g844001fb8721-ab14552068-4k` (16.0.8.301)<br>Loader: ghostlock-oneplus |
| OnePlus 15<br><kbd>Tested</kbd> | CPH2745, CPH2747, CPH2749 | `6.12.23-android16-5-gb2a876903b49-ab14541642-4k` (16.0.9.400)<br>Loader: ghostlock-oneplus |
| OnePlus 15<br><kbd>Tested</kbd> | PLK110 | `6.12.58` (`android16-6`, Android 17 Beta 3)<br>Loader: ghostlock-oneplus |
| OnePlus 16<br><kbd>Tested</kbd> | PYB110 | `6.18.21-android17-5-gf957accaf563-ab15926176-4k` (ColorOS 17 / Android 17)<br>Loader: [CVE-2026-98260-OnePlus16-PYB110-Jailbreak](https://github.com/AzirX1337/CVE-2026-98260-OnePlus16-PYB110-Jailbreak) (`CVE-2026-98260`, ADB; KernelSU or FinaSU) |
| OnePlus 13<br><kbd>Tested</kbd> | IN2060 | `6.6.89-android15-8-gf4dc45704e54-abogki446052083-4k` (16.0.2.403)<br>Loader: ghostlock-oneplus |
| OnePlus 13<br><kbd>Tested</kbd> | IN2060 | `6.6.89-android15-8-g97a9aaefab9a-ab14519050-4k`, `6.6.30-android15-8-g013ec21bba94-abogki383916444-4k`, `6.6.118-android15-8-g93e223c276e7-abogki500782043-4k`<br>Loader: [Anchor](https://github.com/byemaxx/ghostlock-anchor) |
| OnePlus Pad 3<br><kbd>Tested</kbd> | OPD2415 | `OPD2415_16.0.9.400(EX01)`, `6.6.118-android15-8-g2e6b9c3812c5-ab15114928-4k`<br>Loader: [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) |
| OnePlus Pad 3 (CVE-2026-64560)<br><kbd>Experimental</kbd> | OPD2415 / OP6190L1 | Android 16, `AP3A.240617.008`, SPL `2026-09`, `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k` (4 KB; KMI `android15-6.6`)<br>Loader: [opd2415-6.6.118-cve-2026-64560-ksu](https://github.com/youssefnoser/opd2415-6.6.118-cve-2026-64560-ksu) reports KernelSU late-load on locked hardware; race can freeze or panic. Match this exact target. |

Additional ColorOS tooling:

- [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto) is a multi-brand `CVE-2026-98260` launcher that extends the Shark kernel-chain table to Motorola and publishes its own OnePlus, OPPO, and Realme rows. It names exact kernel strings, so check your own `uname -r` against its table instead of the model name.
- [ghostlock-anchor](https://github.com/byemaxx/ghostlock-anchor) remains the one-tap setup for the ghostlock-oneplus chain on OnePlus 13 and similar builds.

Upstream references: [ghostlock-oneplus verified devices](https://github.com/JoinChang/ghostlock-oneplus#supported-devices), [not-feasible layouts](https://github.com/JoinChang/ghostlock-oneplus#not-feasible-stack-layout-incompatible), [Root My Device OnePlus Pad 3](https://github.com/tqmane/Root-My-Device/blob/main/devices/oneplus-pad-3/README.md#supported-target).

## Compatibility notes

Shark-en device sources checked **2026-12-11** against the [pinned upstream support table](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md). This is a source-only refresh, not new hardware verification by this repository. Pending profiles stay separate from documented hardware runs. The CPH2649 port log does not independently verify the CPH2653 alias in the summary table.

- The PLK110 OnePlus 15 entry is the Android 17 Beta 3 kernel. A stable build with a different kernel is not covered.
- OnePlus 13 `IN2060` uses a different root path (UMH).
- GhostLock App lists kernel `6.12.38-android16-5-g844001fb8721-ab14552068-4k` for the OnePlus 15T, while the Ace 6T row above uses the same string. A shared `uname -r` does not prove the same offset layout, so do not treat an Ace 6T result as a OnePlus 15T result or the reverse.
- ghostlock-oneplus has extracted offsets awaiting a device run for OnePlus 15T (`PLZ110`, `6.12.38`). Its not-feasible list includes OnePlus 12 on `6.1.141` and OnePlus 13R / Ace 5 on `6.1.x`. Those are GhostLock stack-layout limits, not a rejection of the separate Shark-en timer results above. Check the exact loader and build.
- [Shark](https://github.com/kpgc10kai/Shark) ([upstream binaries](https://github.com/Yunnijian/Shark-Releases)) targets `CVE-2026-98260` across five current chains (`6.6.118`, `6.12.38`, `6.12.58`, `6.12.69`, `6.18.21`) via Shizuku or Stellar. Check exact chain support before running.
- On the OnePlus 16 (`PYB110`) `6.18.21` kit, upstream warns that `ksud soft-reboot` and `ctl.restart zygote` with Zygisk Next active can freeze the device until a forced full reboot; refresh manager UI via force-stop instead.

Related ColorOS / OPlus pages: [OPPO](./oppo.md), [Realme](./realme.md). Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
