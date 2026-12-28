---
title: Honor
description: Temporary-root device reports, MagicOS builds, and compatibility notes for Honor phones, including loaders, tested builds, and status details.
---

# Honor

Honor devices use single-build loaders such as [ANB Root](https://github.com/Chuniex-0631/honor-anb-an00-root), [CVE-2026-98260-BRM-AN00](https://github.com/sganggs/CVE-2026-98260-BRM-AN00), and community ports based on LSPrivilege.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model or codename | Build or kernel / loader |
| --- | --- | --- |
| HONOR HES-W00 (Win Pad)<br><kbd>Tested</kbd> | HES-W00 | MagicOS 11 / Android 17, `6.12.81-android16-6-g890797cbdad4-abogki586174351-4k` <br>Loader: [CVE-2026-143466-6.12.81](https://github.com/mingyu0401/CVE-2026-143466-6.12.81) (`CVE-2026-143466` run from the shell as UID 2000; it leaks KASLR itself, so no kernel offsets are needed, and the author records `su -c id` returning `uid=0` / `u:r:ksu:s0` with SELinux left Enforcing). The hit is probabilistic: a miss exits cleanly, so a second run is expected, and once it lands you must not kill the parked process or the kernel can panic. [HWP240yes](https://github.com/mingyu0401/HWP240yes) picks the chain by firmware: `11.0.0.112` and `11.0.0.117` use 99491, while `11.0.0.125` offers a six-chain chooser. |
| HONOR X70<br><kbd>Tested</kbd> | HNMTN-Q | Android 16 (SDK 36), build `10.0.0.175(C00E157R103P1)`, `6.1.157-android14-11-g19a495a97bff`<br>Loader: [HNMTN-Q-Jailbreak](https://github.com/GetLogBy/HNMTN-Q-Jailbreak) (`CVE-2026-98260` `posix_cpu_timer` UAF, zero-write `sig_enforce`, Shizuku over Android 11+ wireless pairing, then KernelSU late-load); upstream reports KernelSU `v3.3.2` in use. The APK ships through the repository's Actions workflow, not a release asset |
| HONOR Pad X8a<br><kbd>Tested</kbd> | NDL-W09 | MagicOS `10.0.0.155` (Android 16), `5.15.194-android13-8-gd599c0bde165`<br>Loader: [honor-pad-ndlw09-root](https://github.com/RXHrxh520/honor-pad-ndlw09-root) (`CVE-2026-99491` plus a SukiSU Nova `v3.0.0` `android13-5.15` LKM late-loaded in memory, patched for three struct offsets); `uname -r` must match exactly |
| HONOR 600 (Shark-en)<br><kbd>Tested</kbd><br>[Source](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/ports/honor600-66118/README.md) | VKJ-NX9 / HNVKJX | MagicOS `11.0.0.121(C901E4)` / Android 17, SPL `2026-09-01`, `6.6.118-android15-8-gc901ea41aa32-ab15981388-4k` (KMI `android15-6.6`)<br>Loader: [Shark-en](https://github.com/kpgc10kai/Shark-en) (`CVE-2026-98260`); upstream documents a clean-boot one-tap run on 2026-11-26 with the gated `2.5.1-en.6` APK (versionCode 1039), KernelSU late-load, `uid=0(root)` / `u:r:ksu:s0`, and SELinux Enforcing. |
| HONOR 90<br><kbd>Tested</kbd> | REA-AN00 | MagicOS `9.0.0.200SP1`, `5.10.236-android12-9-gd1575ab10b30`<br>Loader: [GhostLock-Honor90-REA-AN00](https://github.com/anVzdGFtb25/GhostLock-Honor90-REA-AN00) (GhostLock plus a KernelSU LKM loader; only the 9.0.0.200SP1 target is marked verified) |
| HONOR 90 (global)<br><kbd>Tested</kbd> | REA-NX9 | MagicOS `9.0.0.211` / Android 15, `5.10.236` (pure GKI)<br>Loader: [honor90-ghostlock](https://github.com/cyrrp/honor90-ghostlock) (fork of GhostLock-H80GT; verified on `8.0.0.128` `5.10.168`, `8.0.0.160` and `9.0.0.157` `5.10.209`) |
| HONOR 70 / 60 / 60 Pro<br><kbd>Tested</kbd> | FNE-AN00 / LSA / TNA | MagicOS `8.0.221` / `8.0.224`, `5.4.289-qgki-gf6cb1f712a6e` / `5.4.295-qgki-g0fb2656b2b50`<br>Loader: [GhostLock-HonorFne](https://github.com/MSEDGE-CORE/GhostLock-HonorFne) (GhostLock plus a custom KernelSU late-load; PC-side `run_root` scripts) |
| HONOR Magic5<br><kbd>Tested</kbd> | PGT-AN00 | `5.15.180-android13-8-g1c54d617912d`<br>Loader: [magic5-one-click-root](https://github.com/Sakuramoe233/magic5-one-click-root) (PC-side one-click GhostLock -> BakaSU / KernelSU LKM) |
| HONOR Magic8 Pro Air<br><kbd>Tested</kbd> | LDY-AN00 | MagicOS `10.0.0.113` (vulnerable code also confirmed in `10.0.0.170`)<br>Loader: [honor-ldy-an00-ghostlock](https://github.com/iodn/honor-ldy-an00-ghostlock) (GhostLock root shell over authorised ADB) |
| HONOR MagicPad 2 12.3<br><kbd>Tested</kbd> | ROD2-W09 | MagicOS `9.0.0.174` (`6.1.99-android14-11-gbcb506642804-ab13533875`), <br>Loader: [CVE-2026-98260](https://github.com/FZXO11/CVE-2026-98260) (`CVE-2026-98260` PoC/EXP, SELINUX permissive uid 0 shell, KernelSU app) |
| HONOR MagicPad3 Pro 13.3<br><kbd>Tested</kbd> | YLP-W00 | MagicOS `10.0.0` (`6.12.38-android16-5-gfde7767f6ef6-abogki481467632-4k`), MagicOS `11.0.0.109` (`6.12.58-android16-6-g3a7ac1674240-abogki541502914-4k`), `11.0.0.117` SP4 (`6.12.58-android16-6-g142ddad31e60-abogki576095858-4k`)<br>Loader: [CVE-2026-98260](https://github.com/woshigenm/CVE-2026-98260) (`CVE-2026-98260` PoC/EXP, uid-0 shell, KernelSU app) |
| HONOR MagicPad 4 (Chillet's Laboratory)<br><kbd>Experimental</kbd> | YLE-W09 (EEA) | MagicOS `11.0.0.105(C431E10R103P1H2)`, SPL `2026-09-01`, `6.12.58-android16-6-g09eda8c8505a-ab15950084-4k` (4 KB; upstream QEMU check, first Honor port)<br>Loader: [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) |
| HONOR Pad 9<br><kbd>Tested</kbd> | HEY2-W09 / HNHEY2-Q | MagicOS `8.0.0.191C00E185R2P4` / Android 14, `5.10.252-android12-9-ga431fb50f9a2`<br>Loader: [honor-pad9-ghostlock](https://github.com/vexpaer/honor-pad9-ghostlock) (ephemeral KernelSU late-load, no partition writes) |
| HONOR Pad 10<br><kbd>Tested</kbd><br>[Source](https://github.com/chipupelasmolokom9-ops/honor-temp-root) | HEY3-W00 / HNHEY3-Q1 | MagicOS `10.0.0.136C636E4R104P1` (Android 16), `5.15.194-android13-8-00038-g853eb7b6b965-ab15936612` (KMI `android13-5.15`, 4 KB)<br>Loader: [WysseTemp](https://github.com/chipupelasmolokom9-ops/honor-temp-root) (`CVE-2026-98260`; Shizuku/ADB, KernelSU or ReSukiSU late-load, `uid=0(root)` / `u:r:ksu:s0`, SELinux Enforcing; release v1.0) |
| Honor Magic V5<br><kbd>Upstream profile</kbd> | MBH-LGRP1-CHN | MagicOS `11.0.0.117` SP5, `6.6.118-android15-8-ga812a1946391-abogki576098434-4k`<br>Loader: [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260) (`CVE-2026-98260` timer LPE; listed in supported kernel table) |
| HONOR Pad GT (ROL-W60)<br><kbd>Experimental</kbd> | ROL-W60 (MT8792) | Android 14, `6.1.157-android14-11-g8ed20bdebf81`<br>Loader: [ROL-W60 temp root](https://github.com/askyh-aa/ROL-W60-temp-root) (`CVE-2026-98260`; includes `sel_netport_hash` bucket-255 fix module; upstream states no partition writes and locked bootloader preserved) |
| Honor 9X<br><kbd>Experimental</kbd> | HLK-AL00 | HarmonyOS 2.0.0.270 / Android 10, `4.14.116`<br>Loader: [ghostlock-hlk-al00](https://github.com/xiaobright/ghostlock-hlk-al00) (GhostLock `CVE-2026-43499`; runtime temporary root with minimal root manager) |
| HONOR Magic9 Pro Max<br><kbd>Experimental</kbd> | WKL-AN20 / WKL-AN80 | Three verified `6.18.21` builds: `6.18.21-android17-5-g928d1bb4f1d7-abogki542339678-4k` (`CVE-2026-64560` / `CVE-2026-98260`), `...ge186062ea75f-abogki564062290-4k`, `...gfee2325de189-abogki572422516-4k`<br>Loader: [HOneClick](https://github.com/superboyyy/HOneClick) (on-device exploit generator for `6.18` KMI images) |
| HONOR 80 Pro Flat<br><kbd>Tested</kbd> | ANB-AN00 / HNANB | MagicOS `9.0.0.230`; v2.4.1 accepts `R2P5`, `R2P5FE55`, `R4P5` and `R4P5FE55` spellings, with `5.10.236-android12-9-gd671cf8c2b02`<br>Loader: [ANB Root v2.4.1](https://github.com/Chuniex-0631/honor-anb-an00-root/releases/tag/v2.4.1). The hardware evidence is from the earlier test build/user runs; upstream explicitly says the signed v2.4.1 APK itself was not device-installed. |
| HONOR Win2<br><kbd>Tested</kbd> | BRM-AN00 | MagicOS `11.0.0.115` (`BRM-AN00 11.0.0.115(SP7C00E115R101P3)`, Android 17), `6.18.21-android17-5-ge186062ea75f-abogki564062290-4k`<br>Loader: [CVE-2026-98260-BRM-AN00](https://github.com/sganggs/CVE-2026-98260-BRM-AN00) (`CVE-2026-98260`, `BRM ReSuki` Shizuku app or ADB -> BakaSU) |
| HONOR GT Pro (GTPro-TempRoot)<br><kbd>Tested</kbd> | PPG-AN00 | MagicOS `11.0.0.125(SP1C00E125R104P1)`, `6.6.139-android15-8-g160d27909d27-abogki586174352-4k` (exact-`uname -r` gate)<br>Loader: [GTPro-TempRoot](https://github.com/xiaoyuyu6420/GTPro-TempRoot) (`CVE-2026-99491` Wacom UAF through Shizuku, official KernelSU LKM; upstream records 2026-12-07 and 2026-12-08 runs) |
| HONOR X40 (GhostLock)<br><kbd>Tested</kbd> | RMO-AN00 | MagicOS 7.1 / Android 13, `5.4.295-qgki-g572a92298ad8`<br>Loader: [honor-x40-rmo-an00-kernelsu-guide](https://github.com/lilyco-42/honor-x40-rmo-an00-kernelsu-guide) (GhostLock, plus a KernelSU 3.3.2 / 32767 LKM rebuilt for this kernel and loaded with `kln=` and fake kallsyms; `su` works) |
| HONOR Play3 (GhostLock)<br><kbd>Tested</kbd> | ASK-AL00x | Android 10, `4.14.116` (verified fingerprint `HONOR/ASK-AL00x/HWASK-H:10/HONORASK-AL00x/103.0.0.168C00`)<br>Loader: [ghostlock-play3](https://github.com/XSlimeWazReal/ghostlock-play3) (GhostLock/IonStack fops runtime root with an offset scan; source and scripts only, bound to this build) |

Upstream reference: [ANB Root compatibility](https://github.com/Chuniex-0631/honor-anb-an00-root/blob/main/docs/COMPATIBILITY.md).

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) ships these `uname -r` profiles. They are candidates until a hardware run is reported here. Run the app's vulnerability check and stop if it fails.

| Device | Kernel (`uname -r`) |
| --- | --- |
| Honor 400 (DNY-NX9) | `5.15.180-android13-8-00018-g9b2308ac0ad6-ab14563692` |
| Honor Magic V5 (10.0.0.164) | `6.6.89-android15-8-g42db9ecb036b-ab14487600-4k` |
| Honor Magic V5 (9.0.1.160) | `6.6.89-android15-8-gb99b4586a3ee-ab13754593-4k` |
| Honor Magic V5 (10.0.0.105) | `6.6.118-android15-8-g21be90ecfb5e-ab15480137-4k` |

## Compatibility notes

HONOR 600 evidence checked **2026-12-11** against the [pinned Shark-en port log](https://github.com/kpgc10kai/Shark-en/blob/e3a00d2b7d3b6f554f28074ae6220563a0db8d6a/ports/honor600-66118/README.md). This is an upstream hardware report, not Maintainer Verified here; do not reuse the profile for other HONOR models with a `6.6.118` kernel.

- Honor ports listed above each name one or a few exact kernels. The Honor 90 REA-AN00 port keeps 80 GT offsets for older MagicOS builds and only marks `9.0.0.200SP1` as verified, so do not apply the verified row to `8.0.0.128`, `9.0.0.220SP2`, or `9.0.0.230`.
- [ExtractKit](https://github.com/Subtle-profound/ExtractKit) is the shared calibration tool for these ports: it derives kallsyms and struct offsets from the device's own boot image, optionally leaks the KASLR slide through `CVE-2026-98937` (`perf_event_open` callchain), and runs six active CVE chains (`53361`, `99235`, `99491`, `143204`, `98260`, `97935`) from bundled or on-device-calibrated profiles. `CVE-2026-99490` is disabled. Profiles are candidates, not confirmed runs. It selects strictly on the `g<hash>` kernel build because the same `6.1.157-android14-11` release can differ in `k_itimer` size and `task_struct.cred` offset.
- Huawei devices appear on [Other brands](./other-brands.md). Honor kernel profiles in LSPrivilege stay candidates until a hardware run is recorded here.
- [ANB Root's compatibility table](https://github.com/Chuniex-0631/honor-anb-an00-root/blob/main/docs/COMPATIBILITY.md) pins KernelSU manager `v3.3.0` for the ANB-AN00 build, paired with its bundled Honor LKM. v2.4.1 accepts the four firmware spellings `R2P5`, `R2P5FE55`, `R4P5` and `R4P5FE55`; `FE55` is a LightUpdate suffix and may differ between the app reading and the About screen, so match `ro.build.display.id` and the kernel. A user confirmed on 2026-11-11 that root still works after the LightUpdate `26.11.0.115 (FE55)` push. That push contains app and feature components only, not a kernel, boot, or system image, and the confirmation does not extend to later OTAs or other builds.
- [ANB Root v2.4.0](https://github.com/Chuniex-0631/honor-anb-an00-root/releases/tag/v2.4.0) and [v2.4.1](https://github.com/Chuniex-0631/honor-anb-an00-root/releases/tag/v2.4.1) each changed the release signing key. Versions 2.3.5 and earlier cannot update to 2.4.0 in place, and 2.4.0 cannot update directly to 2.4.1. Export diagnostics, fully reboot if root was restored or a recovery attempt was made this boot, then follow upstream's uninstall/reinstall and reauthorization steps. Shizuku and KernelSU do not need uninstalling. The supported device/build is unchanged; v2.4.1 only widens the firmware gate and did not rerun the native exploit.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) also lists Honor kernel profiles, which remain candidates until confirmed on hardware.

### Upstream refresh (2026-12-28)

- [ExtractKit 9.770 (versionCode 959)](https://github.com/Subtle-profound/ExtractKit/releases/tag/v9.770) (2026-12-25) fixes the `143204` profile-save and `97935` calibration read-back issues and adds the `Os.uname()` preflight fallback. Its six active chains are `53361`, `99235`, `99491`, `143204`, `98260` and `97935`; `99490` remains disabled. Upstream explicitly limits this release to offline/static validation with no device retest, so its profiles remain candidates.
- [HonorTempRoot v2.62 (version 154)](https://github.com/LJ6776/HonorTempRoot/releases/tag/v2.62) (2026-12-28) adds the Gitee repository, device-mirror release downloads and an update-check fallback chain of current source → accelerated mirror → Gitee → GitHub. It does not add a hardware result; the earlier kernel-picker, wireless-ADB and KernelSU handoff features remain loader behavior, and its listed kernels stay candidates.
- [ANB Root v2.4.1](https://github.com/Chuniex-0631/honor-anb-an00-root/releases/tag/v2.4.1) adds the R4P5/FE55 firmware spellings but changes the signing key again. The signed release APK was not installed on a device; the native exploit evidence comes from the earlier identical test core.

### Upstream refresh (2026-12-27)

- [ExtractKit-99491](https://github.com/Subtle-profound/ExtractKit-99491) is the `CVE-2026-99491` branch (`9.457`) of [ExtractKit](https://github.com/Subtle-profound/ExtractKit), with the same calibration flow. Both are calibration tools, not support claims.
- The 2026-12-27 HonorTempRoot snapshot was v2.60 (version 152): it collected Honor kernel profiles and per-CVE views behind one kernel picker with wireless-ADB pairing. 2.54 set `CAP_SYS_MODULE` in `cap_bset` to clear `caps eff=0` / `finit_module EPERM`, 2.55 added an exec watchdog, 2.56 to 2.59 fixed wireless-debug switch timing and added a local port-scan fallback when Shizuku was off, and 2.60 wrote the port-scan result to the run log. These are historical loader changes; v2.62 (version 154) is the current release, and its listed kernels stay candidates until a hardware run is documented.
- [ExtractKit](https://github.com/Subtle-profound/ExtractKit) 9.770 fixes the `CVE-2026-143204` profile-save failure and the 97935 calibration read-back, and falls back to the local `Os.uname()` when `uname -r` fails in preflight. The 143204 Honor `PTP-AN10` / `6.6.139` path still accepts only the bundled 111-key profile.
- The X40 and Play3 rows are `5.4`/`4.14` vendor builds with hand-rebuilt LKMs (`kln=`/fake kallsyms on the X40, an offset scan on the Play3). Do not apply either to a nearby MagicOS build, and expect a rebuilt module for any OTA.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
