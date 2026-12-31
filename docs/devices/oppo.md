---
title: OPPO
description: Temporary-root device reports, exact firmware builds, and compatibility notes for OPPO phones and tablets.
---

# OPPO

[ghostlock-oneplus](https://github.com/JoinChang/ghostlock-oneplus) and [Root My Device (Witaqua)](https://github.com/WitAqua-tools/Root-My-Device) provide OPPO payloads matched on exact kernel builds, and [Shark-en](https://github.com/kpgc10kai/Shark-en) targets selected `CVE-2026-98260` ColorOS kernels.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model | Build or kernel / loader |
| --- | --- | --- |
| OPPO Find X9 (Shark-en, Japan au)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/ports/opg07-61258/README.md) | OPG07 / OP5E8BL1 | `OPG07_16.0.10.601(EX01)` (ColorOS 16 / Android 16, SPL `2026-09-01`), `6.12.58-android16-6-g925a103d123c-ab15898589-4k`<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); APK 2.5.12 completed three clean boots on 2026-12-02 with KernelSU late-load and `uid=0(root)` / `u:r:ksu:s0`; bootloader locked. |
| OPPO Find X9 Ultra (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PMA110 / CPH2841 (IN/MY) | ColorOS 17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`; full firmware builds not supplied<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); profile available, 3/3 verification pending. This does not validate every model/kernel pairing. |
| OPPO K15 Pro+ (Shark-en)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/README.md) | PMG110 | ColorOS 17, `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k`; upstream support table does not give a full firmware build or a hardware verification result. Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`). |
| OPPO Find X9 Pro / Find X9 (Shark-Moto, ColorOS 17)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | PLG110 / PLJ110 | ColorOS 17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); profile list only, no run claimed. Separate from the tested OPPO Find X9 au / OPG07 ColorOS 16 entry. |
| OPPO Find X8 / Find X8 Pro, Find X8s, Pad 5 (LSPrivilege)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) | CPH2651 / CPH2659 / PKT110 / OPD2515 | `6.6.118-android15-8-gebdfad32d749-ab15099304-4k` (Find X8 / Find X8 Pro), `6.6.118-android15-8-ge58033dc8ea6-abogki498046332-4k` (Find X8s, Pad 5 and OnePlus Pad 2 share this build)<br>Loader: LSPrivilege profile (checked 2026-12-27); no hardware run recorded |
| OPPO Find X9 / Find X9 Pro, A78 5G (LSPrivilege)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) | CPH2797 / CPH2791 / unknown | `6.12.23-android16-5-g82efd98459a2-ab14457512-4k` (Find X9 / Find X9 Pro), `6.6.118-android15-8-o-ga031df45165f-4k` and `6.6.118-android15-8-o-g178752722809-4k` (A78 5G, two builds)<br>Loader: LSPrivilege profile (checked 2026-12-27); no hardware run recorded |
| OPPO Find X9s Pro / Find X10 (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | PME110EX / PMX110 | ColorOS 17; `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); profile list only, no run claimed. Do not conflate OPPO Find X10 (PMX110) with Find X10 Pro Max. |
| OPPO Find X8 Ultra / Find N5 / Find N6 (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | PKJ110 / PKH110 / CPH2765 | ColorOS 17; Find X8 Ultra `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k`; Find N5 `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k`; Find N6 `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); profiles only. |
| OPPO Pad Mini / Pad 5 Pro (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | OPD2512 / OPD2511 | ColorOS 16/17; Pad Mini `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`, `6.12.58-android16-6-g7704a1ae279b-ab15213644-4k`; Pad 5 Pro `6.12.69-android16-6-g242e1a07f878-ab15865446-4k`, `6.12.69-android16-6-g5fd39602326e-ab16372235-4k`<br>Loader: Shark-Moto; upstream profiles only. |
| OPPO Pad 4 Pro (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/8ddbb6ecad3f624a192eb32e39883de1c2ce62db/README.md) | OPD2409 | ColorOS 17, `6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k`<br>Loader: Shark-Moto; upstream profile only. |
| OPPO Find X8s<br><kbd>Tested</kbd> | PKT110 | ColorOS 17 / Android 17, `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k`<br>Loader: [oppo-jailbreak](https://github.com/tw0m8/oppo-jailbreak) (app `RootNow`; KernelSU-Next reports Working, LKM, jailbreak mode) |
| OPPO Find N2<br><kbd>Tested</kbd> | PGU110 (SM8475) | KMI `android12-5.10`, `5.10.236` (post-OTA `5.10.246`) <br>Loader: [findn2-ksu-chain](https://github.com/pubglite55/findn2-ksu-chain) (futex-PI write -> cred overwrite -> self-built KernelSU LKM; SELinux stays Enforcing) |
| OPPO Pad 3<br><kbd>Tested</kbd> | OPD2405 / OP6159L1 | Android 16, `6.1.157-android14-11` (GKI, 4 KB pages)<br>Loader: [opd2405-MultiRoot](https://github.com/Yunxi422/opd2405-MultiRoot) (`adb shell` uid 2000 -> uid 0, optional KernelSU late-load; ReSukiSU 4.2.0-rc3) |
| OPPO Reno7 5G<br><kbd>Experimental</kbd> | OP5227 | Android 12, `5.4.254-qgki-gaa96eae94d32`<br>Loader: [ghostlock54-OPPO-Reno7-5G](https://github.com/qunbot/ghostlock54-OPPO-Reno7-5G) (GhostLock54; replaces `cred` with `init_cred` and drops seccomp, so it gives a root shell rather than a manager) |
| OPPO A96<br><kbd>Experimental</kbd> | PFUM10 | `CVE-2026-43499` chain into a BakaSU driver<br>Loader: [BakaSU-PostLock](https://github.com/poisongod/BakaSU-PostLock) (post-relock toolkit with `ocsk` kernel-defence probes against `OPLUS_ROOT_CHECK` and boot-restore scripts) |
| OPPO K15 Pro+<br><kbd>Experimental</kbd> | PMG110 | `PMG110_16.0.9.400(CN01)`, `6.6.118-android15-8-g93e223c276e7-abogki500782043-4k`<br>Loader: [Root My Device (Witaqua)](https://github.com/WitAqua-tools/Root-My-Device) |
| OPPO Find X7<br><kbd>Upstream profile</kbd> | Dimensity 9300 | `6.1.157-android14-11-o-ga8ed1c96e9fd`, `6.1.157-android14-11-o-g2d576b643492` (exact-kernel match required)<br>Loader: [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260) (`CVE-2026-98260` timer LPE; upstream lists both kernels in the supported table) |
| OPPO Pad 4 Pro<br><kbd>Tested</kbd> | n/a | `6.6.89-android15-8-g096cdb6ecefc-ab14358676-4k`<br>Loader: ghostlock-oneplus |
| OPPO Find X9 Ultra (Shark-en, CVE-2026-99491)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.6.5) | CPH2841 | ColorOS `17.0.2.300`, `6.12.69-android16-6-gb1d12d482d76-ab16966461-4k`<br>Loader: [Shark-en 2.6.5](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.6.5) (`CVE-2026-99491`); six clean roots with KernelSU 3.3.2 over two rounds after the securebits handshake fix, but a minority of attempts end in an unexplained full reboot, so cold-reboot before retrying |
| OPPO A5 Pro 5G<br><kbd>Tested</kbd> | CPH2695 | `CPH2695_17.0.0.100(EX01)` and `CPH2695_17.0.0.101(EX01)`, `6.18.21-android17-5-o-g4db87b1471c8-4k`<br>Loader: [cph2695-coloros17-temp-root](https://github.com/jayrajsinhb/cph2695-coloros17-temp-root) (Sesame timer route, ReSukiSU handoff; upstream notes say temporary root was active on both builds) |
| OPPO Reno4 SE 5G<br><kbd>Tested</kbd> | PEAM00 (MT6853) | ColorOS 12, `4.14.186+`, fingerprint `OPPO/PEAM00/OP4E6B:12/SP1A.210812.016/Q.14d87d9-1:user/release-keys`<br>Loader: [peam00-temp-root](https://github.com/yinxingxuwu/peam00-temp-root) v2.7 / [TideRoot](https://github.com/yinxingxuwu/peam00-temp-root/tree/main/lsprivapp) (`tideroot_1.0.apk`): 8-byte kernel window write → `uid=0`, SukiSU Nova LKM and Zygisk/LSPosed on the exact PEAM00 build, with automatic retries on kernel panics (37/37 zero-zone VAL upstream). Only PEAM00/PEAT00/PDYT20 are runnable; PEAT00 and PDYT20 are community/offline ports without the same hardware log |
| OPPO A5 2020<br><kbd>Tested</kbd> | CPH1943 | build `C.98`, `4.14.117`<br>Loader: [oppo-a5-root](https://github.com/sosukigara/oppo-a5-root) (GhostLock `CVE-2026-43499` plus Magisk 31.1, with a boot app that re-roots; README says tested on CPH1943 / C.98 — other models in the family need re-derived offsets) |
| OPPO Reno12 Pro<br><kbd>Upstream profile</kbd> | PJW110 | `5.15.197-android13-8-o-g00d4e8e246c3`<br>Loader: [橘子提权](https://github.com/wmdhs12138/CVE-2026-99235-vivo-5.15.197) (`CVE-2026-99235` preset profile; no hardware run recorded here) |

Additional OPPO ports:

- [oppo-jailbreak](https://github.com/tw0m8/oppo-jailbreak) ships `RootNow` and was field-tested on a retail Find X8s on the latest ColorOS 17.
- [findn2-ksu-chain](https://github.com/pubglite55/findn2-ksu-chain) builds its own KernelSU module and keeps SELinux Enforcing; it is the clearest end-to-end write-up for a MediaTek-free OPPO target.
- [opd2405-MultiRoot](https://github.com/Yunxi422/opd2405-MultiRoot) credits [cuteaplane/CVE-2026-98260-for-OPD2501](https://github.com/cuteaplane/CVE-2026-98260-for-OPD2501) and [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260) as its same-KMI sources.

Upstream references: [ghostlock-oneplus verified devices](https://github.com/JoinChang/ghostlock-oneplus#supported-devices), [not-feasible layouts](https://github.com/JoinChang/ghostlock-oneplus#not-feasible-stack-layout-incompatible), [Root My Device (Witaqua) targets](https://github.com/WitAqua-tools/Root-My-Device-Payloads/releases/latest/download/targets-v2.json).

## Compatibility notes

Shark-en device data checked **2026-12-27**. The OPG07 result is specific to the Japanese au build; do not transfer it to other Find X9 variants sharing a kernel string. The Find X9 Ultra entries are profiles, not hardware results.

- OPPO Pad 4 Pro uses a different root path (UMH) in ghostlock-oneplus.
- ghostlock-oneplus has extracted offsets awaiting a device run for OPPO Reno10 Pro+ (`CPH2521`, `5.10.236`) and OPPO Find X9 Pro (`PLG110`, `6.12.23`). Its not-feasible list includes OPPO Find X9 Ultra. Check both before trying a build.
- [Shark-en](https://github.com/kpgc10kai/Shark-en) ([upstream binaries](https://github.com/Yunnijian/Shark-Releases)) lists `CVE-2026-98260` chains (`6.6.118`, `6.12.38`, `6.12.58`, `6.12.69`, `6.18.21`) covering selected OPPO builds alongside OnePlus and Realme. Its device table added OPPO K15 Pro+ (`PMG110`) on `6.6.118-android15-8-g9bc34d5b0c79-abogki537459655-4k` in November 2026; that entry is an upstream profile with a linked working report, not a hardware run verified here.

### Upstream refresh (2026-12-27)

- Shark-en 2.6.10 keeps the Find X9 Ultra `CPH2841` `17.0.2.300` `CVE-2026-99491` chain (`6.12.69-android16-6-gb1d12d482d76-ab16966461-4k`) and flags an intermittent full-device reboot that reproduced with KernelSU Next, a seven-retry experiment build and the upstream reference chain. Treat the 6/6 KernelSU result as unstable, cold-reboot before retrying, and do not retry in the same boot.
- Upstream v2.6.35 splits the 6.18 KMI into `-kg5`/`-kg6` builds for FinaSU 2.0.6 and SukiSU Nova 3.0.0. A manager update can therefore change which module file the loader picks without any change to `uname -r`.
- [Oplus Multi Root](https://github.com/touchscale/Oplus-Multi-Root) is at `3.02-multi` (versionCode 363): nine selectable managers (KernelSU, KernelSU Next, BakaSU, SukiSU Ultra, YukiSU, SukiSU Nova, FinaSU, MilkSU, 7kimisu) and a two-stage `timerpf` path for the 98260 `6.1` series that polls `/proc/modules` for `KSU_LOADED` and `ROOT_SHELL_OK`.

Related ColorOS / OPlus pages: [OnePlus](./oneplus.md), [Realme](./realme.md). Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
