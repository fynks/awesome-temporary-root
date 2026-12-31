---
title: Other Brands
description: Temporary-root ports and GhostLock kernel profiles for Motorola, Lenovo, Sony, Huawei, TECNO, Infinix, RedMagic, Sharp, and Boox devices.
---

# Other brands

Huawei, Motorola, Lenovo, Sony, TECNO, Infinix, RedMagic (Nubia), Sharp, and Boox devices are covered by single-device ports and by the kernel-profile list in [LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md). A profile only names a kernel string. It is not a hardware result, so the second table marks those rows as candidates.

Honor and Huawei share some kernel lines but not firmware or signing, so Honor ports stay on the [Honor](./honor.md) page. Amazon, NVIDIA, Meta, Meizu, Rokid, and TCL stay on the [Amazon, NVIDIA, Meta, Meizu, Rokid, and TCL](./other.md) page.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model or codename | Build or kernel / loader |
| --- | --- | --- |
| Motorola Signature (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/v2.7.0/README.md) | Model code not supplied | Android 17; `6.12.58-android16-6-gb0a9599c6c01-ab14987696-4k`, `6.12.58-android16-6-g09eda8c8505a-ab15950084-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`); upstream profiles only. |
| Motorola Edge 70 Pro (Shark-Moto)<br><kbd>Upstream profile</kbd><br>[Source](https://github.com/CYB3R0ID694/Shark-Moto/blob/v2.7.0/README.md) | `merc` | Android 16 / SDK 36, security patch `2026-08-01`, firmware `W3WMS36.40-75-5-2`; `6.6.89-android15-8-gdcee9aa4fcbc-ab14676413-4k`<br>Loader: Shark-Moto (`CVE-2026-98260`). The v2.5.3 release calls this hardware-tested, but [issue #2](https://github.com/CYB3R0ID694/Shark-Moto/issues/2) records a failed native probe rather than a root run; keep the exact profile without a `Tested` claim. |
| Motorola Edge 70 Max (LaudaRoot)<br><kbd>Experimental</kbd> | XT2611-1 (SM8845, `avr`) | `6.12.58-android16-6-ga0924fec0959-ab16880834`<br>Loader: [LaudaRoot-exploit](https://github.com/onlymykazari/LaudaRoot-exploit) (Wacom touch-input UAF research chain written after the November 2026 patch broke the `CVE-2026-98260` onetap/TimerRoot tool, then KernelSU late-load with SELinux left Enforcing; research reproduction, no separate device log). The README does not name the Wacom CVE, so do not label it 99490 or 99491 without checking the source |
| Lenovo Tab Pro GT (China)<br><kbd>Tested</kbd> | TB710FU (SM8650) | `6.1.128-android14-11-g5c2cea985a84-ab13606743` (Android 16, 4 KB pages)<br>Loader: [cve-2026-98260-tb710fu](https://github.com/aoxzh/cve-2026-98260-tb710fu) (`CVE-2026-98260`, on-device Shizuku app; patches the `.ko` on-device for kallsyms, vermagic, and `__versions`; manager reports `Working [Jailbreak mode]`) |
| REDMAGIC 12 Pro (Shark-en)<br><kbd>Tested</kbd> | NX819J | `6.18.21-android17-5-gedb80646c73d-ab16663371-4k`<br>Loader: [Shark-en 2.5.16](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.5.16) (`CVE-2026-98260`); upstream reports 6/6 cold-boot runs ([profile and stock boot image #42](https://github.com/kpgc10kai/Shark-en/issues/42)). |
| Lenovo Legion Y700 (TB320FC)<br><kbd>Tested</kbd> | TB320FC (SM8475 / cape) | ZUX OS `1.1.350`, `5.10.209-android12-9-gef44381c3e04-ab50`<br>Loader: [tb320fc-temp-root](https://github.com/armyja/tb320fc-temp-root) (GhostLock one-tap app; rejects any other `uname -r`) |
| Lenovo TB365FC<br><kbd>Tested</kbd> | TB365FC | ZUXOS 1.5.10.178 / Android 16, `5.15.170-android13-8-00003-g9a0b9d56c900-ab13225392`<br>Loader: [GhostLock-TB365FC](https://github.com/wonjj6768/Lenovo-TB365FC-GhostLock-CVE-2026-43499) (GhostLock `CVE-2026-43499` + DirtyPipe cred patch; KernelSU LKM; per-boot, no unlock/flash) |
| Lenovo Tab Plus / Xiaoxin Pad Pro 12.7<br><kbd>Upstream profile</kbd> | TB375FC | `6.1.172-android14-11-g1c369adfa332-ab16037590`<br>Loader: [root-my-lenovo-tb375fc](https://github.com/shunyungwang/root-my-lenovo-tb375fc) (app v2.2.0; the bundled profile marks `CVE-2026-98260` and `CVE-2026-99491` verified, but the repository carries no device log). The existing row for this model is only an LSPrivilege profile on `6.1.138` |
| Lenovo tablet (ghostroot)<br><kbd>Upstream profile</kbd> | TB371FC | `4.19.157-perf+`<br>Loader: [ghostroot](https://github.com/thesayol/ghostroot) (GhostLock `CVE-2026-43499` single-app temporary root; upstream claim, no hardware log) |
| nubia Z40 Pro<br><kbd>Tested</kbd> | NX701J (SM8450) | MyOS `14.5.20` / Android 14, kernels `5.10.198` and `5.10.226`<br>Loader: [nubia-z40pro-temproot](https://github.com/prts168/nubia-z40pro-temproot) (GhostLock `CVE-2026-43499`; README says verified on both kernels, with a separate profile per kernel build — the offsets change between them) |
| Huawei P50 Pro<br><kbd>Tested</kbd> | JAD-AL00 | HarmonyOS `3.0.0.205` / `4.0.0.132` / `4.2.0.211`, `5.4.86-qgki` (two `-dirty` builds per release)<br>Loader: [GhostLock-P50Pro-JAD-AL00](https://github.com/anVzdGFtb25/GhostLock-P50Pro-JAD-AL00) (GhostLock plus a KernelSU LKM loader; the manifest refuses unknown kernels) |
| Huawei Mate 40 Pro<br><kbd>Tested</kbd> | NOH-AN00 / NOH-AN01 | EMUI `11.0.0.192` / Android 10, `4.14.116`<br>Loader: [NOH-AN01-TEMPROOT v4.3.0](https://github.com/RyanLeeZH-CN/NOH-AN01-TEMPROOT) (GhostLock `CVE-2026-43499` plus a KirinSU-compatible `kernelsu_noh.ko` with KernelSU Manager `3.1.0` / UAPI 6, or a `/system/bin/su` Magisk-compatible fallback; the KirinSU app auto-checks model and firmware and retries clean misses up to three times. Upstream says verified exclusively on `NOH-AN00`/`NOH-AN01` at EMUI `11.0.0.192` — do not run on other models or firmware builds) |
| Huawei nova 6<br><kbd>Experimental</kbd> | WLZ-AL10 | HarmonyOS `4.2.0.121` / Android 12, `5.10.43`<br>Loader: [cve-2026-98260-for-nova6](https://github.com/sofa7320/cve-2026-98260-for-nova6) (`CVE-2026-98260` proof without a manager: a forged credential in the `u:r:init:s0` domain with full `cap_effective`, self-checked and reported as `NOVA6_PROOF_OK`; trimmed version, not retested on device. The holder processes must stay resident until a clean reboot) |
| Huawei MatePad (LYA family)<br><kbd>Upstream profile</kbd> | LYA-AL00L | HarmonyOS 4 / Android 10, `4.14.116`<br>Loader: [lya-ghostlock](https://github.com/chenxi-eumenides/lya-ghostlock) (GhostLock `CVE-2026-43499` one-tap app plus a SukiSU Nova LKM; upstream claim, no hardware log) |
| Huawei RNE-AL00<br><kbd>Tested</kbd> | RNE-AL00 | `4.4.23+`<br>Loader: [rne-al00-ghostlock-root](https://github.com/wudi-try/rne-al00-ghostlock-root) (GhostLock `CVE-2026-43499` temporary root, then NVMe `USRKEY` unlock and Magisk persistence). **Warning:** the same repository documents bootloader unlocking and persistent root, which is outside temporary-root scope — use the temporary-root step only if that is all you need |
| Huawei Mate 40E<br><kbd>Experimental</kbd> | OCE-AN50 | HarmonyOS `4.2.0.196`, `5.10.43`<br>Loader: [cve-2026-43499-oce-an50-temproot](https://github.com/67yttuyt/cve-2026-43499-oce-an50-temproot) (GhostLock `CVE-2026-43499` research app; known panics, repository archived) |
| Huawei MatePad 11 (2021)<br><kbd>Experimental</kbd> | DBY-W09 | HarmonyOS `4.2.0.213`, `4.19.157`<br>Loader: [GhostLock-MatePad11](https://github.com/natsuu233/GhostLock-MatePad11) (research-only chain; other builds need their own offset calibration) |
| Huawei Mate 30 Pro 4G<br><kbd>Tested</kbd> | LIO-AL00 (Kirin 990) | HarmonyOS `4.2.0.136` (API 31), `5.10.43`<br>Loader: [LIO-AL00-Proot](https://github.com/djakh564/LIO-AL00-Proot) (`CVE-2026-43499` from an unprivileged adb shell, then a SukiSU Nova LKM built from source for this model; `/proc/modules` must show `kernelsu ... Live`). Upstream warns that other Kirin 990 `5.10.43` builds, such as the Nova6 `WLZ-AN00`, use different offsets and are not adapted |
| Huawei MatePad Pro 11 (2024)<br><kbd>Tested</kbd> | XYAO-W00 | HarmonyOS `4.2.0.251`, `5.10.43`<br>Loader: [GhostLock-XYAO](https://github.com/Hakuin123/GhostLock-XYAO) (`CVE-2026-43499` port driven from Windows over USB debugging; its `XYAO_POC_CHECK` gate must print `uid=0 euid=0`). Upstream verified only this model and OS build |
| Huawei P40 Pro<br><kbd>Experimental</kbd> | ELS-AN00 (Kirin 990 5G) | HarmonyOS 4.2 / Android 12, `5.10.43`<br>Loader: [xuqianhui1001/P40pro-ghostlock](https://github.com/xuqianhui1001/P40pro-ghostlock) (GhostLock `CVE-2026-43499` research port; upstream reports uid 0 from adb shell and an in-kernel read/write window, but no SELinux/HKIP bypass or persistent root) |
| Huawei TEL-AN10<br><kbd>Experimental</kbd> | TEL-AN10 (Kirin 810) | `4.14.116`<br>Loader: [ghostlock-tel-an10](https://github.com/XuexGao/ghostlock-tel-an10) (4.14 trigger and exploit offsets from the device `System.map`; full chain port still in progress) |
| Sony Xperia 1 VI<br><kbd>Tested</kbd> | XQ-EC72 family (model not supplied) | `6.1.162-android14-11-g40b1a8089d75-ab14960999`<br>Loader: [xperia1vi-root](https://github.com/RetributionByRevenue/xperia1vi-root) (GhostLock over ADB only, per-boot KernelSU) |
| Motorola Edge 60 Pro<br><kbd>Not supported</kbd> | XT2507-2 (cybert) | Android 17, `6.1.157-android14-11-g14047afecd8b-ab16012876` (4 KB pages)<br>[Research report](https://github.com/BKV0369/CVE-2026-98260-Motorola): `CVE-2026-98260` is unpatched and the race is won, but the write lands in `__ro_after_init` and panics the kernel; no root |
| Humane AI Pin<br><kbd>Experimental</kbd> | `penumbra` (Snapdragon W5 Gen 1) | Build not supplied<br>Loader: [humane-aipin-ghostlock](https://github.com/TheAndersMadsen/humane-aipin-ghostlock) (source-only GhostLock PoC; the service is discontinued, so only the exploit path is documented) |
| REDMAGIC 10 Pro<br><kbd>Tested</kbd> | NX789J | Android kernel 6.6 (GKI) on the stock build; later moved to Evolution X with a built-in KernelSU Next kernel<br>Loader: [Arch-Magic](https://github.com/gauchitodev/Arch-Magic) (GhostLock temporary root path on the locked bootloader, documented end-to-end with Arch Linux on top; the ROM path is not temporary root) |
| StepX Neo (CVE-2026-99491)<br><kbd>Tested</kbd><br>[Source](https://github.com/cv-superding/stepx-neo-temp-root) | PZ261A / pandora (SM8845) | Android 16, `6.12.58-android16-6-g6eb1fd3c6de8-ab36-4k`<br>Loader: [stepx-neo-temp-root](https://github.com/cv-superding/stepx-neo-temp-root) (`CVE-2026-99491` + KernelSU-Next; `RESULT=OK`, `uid=0(root)` / `u:r:ksu:s0`, module live; [StepX-Neo-CVE-2026-99491](https://github.com/wsztdd-ui/StepX-Neo-CVE-2026-99491) is the research record for the same build) |
| LG G6 (H870S)<br><kbd>Experimental</kbd> | h870 (Snapdragon 821) | Build not supplied; `CVE-2019-2215` binder UAF, with a battery charge limiter<br>Loader: [lg-g6-h870s-temp-root](https://github.com/cnwc/lg-g6-h870s-temp-root) (legacy kernel primitive, not one of the 2026 chains) |

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) ships these `uname -r` profiles. They are candidates until a hardware run is reported here. Run the app's vulnerability check and stop if it fails.

| Device | Kernel (`uname -r`) |
| --- | --- |
| Sony Xperia 5 IV (SO-54C / PDX-224) | `5.10.236-android12-9-00014-gb97c62c4e7d1` |
| Sony Xperia 1 V | `5.15.189-android13-8-00016-g51bba4309aac-ab14546557`, `5.15.189-android13-8-00004-g1c3825f8ac0a-ab14110541` |
| Sharp AQUOS R8 (SH-R80) | `5.15.178-android13-8-00025-g7feb0b0b7cd8-ab14134651` |
| Sharp AQUOS sense10 (SH-M33) | `6.1.157-android14-11-g27b608536f86-ab14702606` (upstream note: Shizuku recommended) |
| RedMagic 8 Pro | `5.15.167-android13-8-00017-gb1f32b310a30-ab12826353` |
| RedMagic 9 / 9S Pro | `6.1.145-android14-11-g11c274d0441f-ab14259673` (`REDMAGICOS11.0.5MR1_GB`) |
| RedMagic 10 Pro, 11 Air, Tablet 3 Pro | `6.6.92-android15-8-g3637f4904cf5-ab13944661-4k` |
| RedMagic 11 Pro, Tablet 5 Pro | `6.12.23-android16-5-gf1bdb13583da-ab13761046-4k` |
| RedMagic Tablet 3 Pro | `6.6.30-android15-8-g54dcbfbef792-ab12368803-4k` |
| Motorola Razr 50 Ultra / Razr+ 2024 | `6.1.145-android14-11-geaa643a2c0ee-ab14763719` |
| Motorola Edge 60 Fusion | `6.1.145-android14-11-g9b69cc399ae1-ab14819715` |
| Motorola Edge 40 | `6.6.127-android15-8-gb947b5758b2a-ab15580855-4k` |
| Motorola Razr 60 Ultra | `6.6.118-android15-8-gbf8cd367de7a-ab15314822-4k` |
| Motorola Razr Fold | `6.12.38-android16-5-g1d46253471dd-ab15048002-4k` |
| Lenovo Xiaoxin Pad Pro 12.7 (TB375FC) | `6.1.138-android14-11-g151cf2b6bfbe-ab13719792` |
| Lenovo Yoga Tab Plus (TB520FU) | `6.1.138-android14-11-g2ecae636cf9b-ab14676408` |
| Lenovo Xiaoxin Pro GT 13 | `6.6.82-android15-8-g076ac12bde16-ab13715361-4k` |
| Lenovo Legion Tab Gen 5 (China) | `6.12.30-android16-5-g1750f757fabe-ab13938768-4k` |
| Lenovo Legion Y700 Wuji | `6.12.38-android16-5-g74ad46052215-ab14494108-4k` |
| TECNO POVA 7 4G (TECNO LJ6) | `6.12.38-android16-5-gb575a0b6e647-ab14355190-4k` |
| Infinix Note 50s 5G, Infinix GT 30 (X6876) | `6.1.145-android14-11-g09f1c0074ad7-ab14226177` |
| Infinix GT 30 Pro (X6873) | `6.1.157-android14-11-ga8b0b542991e-ab15601211` |
| Boox Onyx NoteAir6C | `6.1.134-android14-11-maybe-dirty` |
| NX809J / NX888J | `6.12.38-android16-5-g665eafb62659-ab14778838-4k` |
| Telekom T-Phone 3 / T-Mobile REVVL 8 (Lynx) | `6.6.98-android15-8-g8bbec8bf8976-ab14106085-4k` |

Upstream references: [LSPrivilege profile list](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md), [TB710FU port](https://github.com/aoxzh/cve-2026-98260-tb710fu#readme), [TB320FC port](https://github.com/armyja/tb320fc-temp-root#readme), [P50 Pro port](https://github.com/anVzdGFtb25/GhostLock-P50Pro-JAD-AL00#readme), [Xperia 1 VI port](https://github.com/RetributionByRevenue/xperia1vi-root#readme), [Edge 60 Pro report](https://github.com/BKV0369/CVE-2026-98260-Motorola#readme).

## Compatibility notes

- The Lenovo TB710FU port matches one kernel string and one Android 16 build. Its own README rejects a different `uname -r` at launch, so an OTA can turn it into a refusal rather than a failure.
- The Motorola Edge 60 Pro entry is a documented failure, kept because the analysis is useful: the futex race is won, but `selinux_state` sits in a read-only page, so the write faults and panics. KASLR leak sources (`perf_event_open`, `/proc/kallsyms`, `dmesg`, `pstore`) are all blocked for `shell` on that build. Do not read it as a partial success.
- LSPrivilege profiles are keyed on the full kernel release. Two devices that share a KMI can still differ in layout, and a MediaTek profile usually needs `kernel_phys_load` / `kernel_phys_offset` from the device's own boot image before it can run.
- The Humane AI Pin repository is source-only and the product is discontinued. Treat it as an exploit reference, not a supported target.
- For any of these devices, a bootloader-unlock or `fastboot` step is permanent root, not temporary root. See [Tools and managers](../guide.md#tools-and-managers).

### Upstream refresh (2026-12-28)

- [Shark-Moto v2.7.0](https://github.com/CYB3R0ID694/Shark-Moto/releases/tag/v2.7.0) is the current stable release and its supported-device table includes Motorola Signature and Edge 70 Pro (`merc`). The v2.6 notes also announce RMX5003, RMX3867, CPH2869 and V2514 profiles, but those four are absent from the v2.7.0 table, so they are not added as current stable profiles. The v2.5.3 hardware-verification wording for Edge 70 Pro and POCO M7 Pro is recorded without treating it as a substitute for an exact firmware/run report.

### Upstream refresh (2026-12-27)

- The StepX Neo row is the `CVE-2026-99491` Wacom chain on `6.12.58`, with `RESULT=OK` and a live KernelSU-Next module; the research record and the reproduction package are separate repositories for the same build.
- Arch-Magic documents GhostLock temporary root on the REDMAGIC 10 Pro under a locked bootloader; its later Evolution X setup is permanent root and is not a temporary-root result. The REDMAGIC 12 Pro row above stays the Shark-en result for that model.
- The LG G6 row is a legacy `CVE-2019-2215` binder primitive kept for completeness. It predates the 2026 chains and shares no offsets with them.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege) (formerly GhostLock App) supplies the profile table below; its 2026-12-26 build only changed the DirtyWrap payload layout and sorted the profile table.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
