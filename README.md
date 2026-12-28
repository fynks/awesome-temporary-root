<div align="center">

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/public/images/ghost-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/public/images/ghost-dark.svg">
  <img src="docs/public/images/ghost-light.svg" alt="Awesome Temporary Root ghost logo: a ghost silhouette with a hash symbol cut out of its body" width="96" height="96">
</picture>

# Awesome Temporary Root

[![Awesome](https://awesome.re/badge-flat2.svg)](https://awesome.re)
[![Kernels](https://img.shields.io/badge/kernels-4.4--6.18-informational?style=flat-square)](#supported-devices)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/fynks/awesome-temporary-root?style=flat-square)](https://github.com/fynks/awesome-temporary-root/stargazers)

<small>Curated loaders, devices, and modules for DirtyFrag, GhostLock & more.</small>

<!-- web-app-link:start -->

<a href="https://awesome-temporary-root.pages.dev" aria-label="Open the Awesome Temporary Root web app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/images/web-app-card-dark.svg">
    <img src="docs/public/images/web-app-card-light.svg" alt="Open the web app. Search devices, modules and guides." width="260" height="72">
  </picture>
</a><br><br>

<!-- web-app-link:end -->

**[Supported devices](docs/devices/index.md)** · **[Tools and managers](#tools-and-managers)** · **[Modules and apps](docs/modules/index.md)** · **[Quick start](#quick-start)** · **[FAQ](#troubleshooting-and-faq)**

</div><br>
<details><summary>👉 Click to show complete <strong>Table of Contents</strong></summary>

## Contents

- [What is temporary root?](#what-is-temporary-root)
  - [Verify your device before running anything](#verify-your-device-before-running-anything)
- [Supported devices](#supported-devices)
  - [Browse by brand](#browse-by-brand)
  - [Live upstream tables](#live-upstream-tables)
- [Tools and managers](#tools-and-managers)
- [Modules](#modules)
- [Firmware and recovery resources](#firmware-and-recovery-resources)
- [Research resources](#research-resources)
- [Quick start](#quick-start)
- [Troubleshooting and FAQ](#troubleshooting-and-faq)
- [Contributing and disclaimer](#contributing-and-disclaimer)
- [As seen on YouTube](#as-seen-on-youtube)
- [Sources](#sources)

</details><br>

> [!IMPORTANT]
> This project is only for accumulating all knowledge, tools, modules, and other resources relating to temporary rooting in one place.
> Unfortunately, porting temporary solutions to specific devices is out of scope of this project.

---

## What is temporary root?


Temporary root gives an app or an ADB shell root access for the **current boot only**. Some methods provide a root shell; others late-load a compatible KernelSU module. A full reboot clears the active session. These methods can work with a locked bootloader without flashing a boot image.

**You can:** get `su` in apps you approve, run root apps and modules for this session, and leave verified boot, the stock kernel, and recovery untouched.

**It does not:** survive a full reboot, unlock the bootloader, install a custom ROM or kernel, or guarantee banking apps and Play Integrity. Root access can still modify files or partitions; such changes may persist and can prevent booting.

The loader that works depends on the device, its firmware build, and its kernel. Match all three. See [vulnerabilities and methods](docs/vulnerabilities.md) for evidence and limitations.

<details>
<summary>Click to show <strong>how the loaders work</strong></summary>

<br>

Loaders use one of these privilege-escalation routes:

| Route | Bug or feature | Main limitation |
| --- | --- | --- |
| DirtyFrag | [CVE-2026-43284](https://www.cve.org/CVERecord?id=CVE-2026-43284), ESP-in-UDP page-cache write | Requires a KMI-matched kernel module; success or explicit failure |
| DirtyFalg-vr | DirtyFrag fork for vivo/iQOO `vr.ko` | Disarms `__tracepoint_sys_exit`; may require LKM extraction |
| DFReroot | DirtyFrag second stage | Persists a system-UID app for later boots |
| LSPromise | `CVE-2026-49881` + DirtyFrag | Android 17-to-KernelSU chain; no Shizuku |
| GhostLock | CVE-2026-43499 futex use-after-free | Race-based; retries and kernel panics are possible |
| Adreno GPU | CVE-2025-21479 GPU command-packet defect | Snapdragon devices with firmware before Qualcomm's June 2025 fix |
| POSIX CPU timer (98260) | CVE-2026-98260 use-after-free | Used by Chillet's Laboratory, Shark and device-specific ports; requires exact `uname -r` and page size |
| POSIX CPU timer (64560) | CVE-2026-64560 use-after-free | Distinct bug from CVE-2026-98260; separate patch floors (see [vulnerabilities](docs/vulnerabilities.md)); used by selected exact-build ports |
| Use-After-Rebirth (143204) | CVE-2026-143204 TCP role-transition use-after-free | Per-build offsets and a probabilistic race; root shell plus optional manager handoff where the port stages one |
| DirtyWrap (145930) | CVE-2026-145930 kTLS copy-cursor page-cache write | Needs kTLS (`CONFIG_TLS`), kprobes and a loadable module; experimental backend in LSPrivilege |
| Vendor / boot-chain | Vendor service, permissive fastboot command, or bootloader bypass | Device-specific; bootloader bypasses can factory-reset or brick |

For CVE-2026-98260, upstream fixed stable branches are `6.1.191`, `6.6.158`, `6.12.112`, `6.18.54`, and `7.2.8`; `7.3` is unaffected. Vendor backports may differ.

For CVE-2026-143204 (Use-After-Rebirth, TCP request-child out-of-order queue), the upstream fix `8cc3aef0cb19` is in `6.1.194`, `6.6.164`, `6.12.121`, `6.18.67` and `7.3.8`. The related `CVE-2026-143466` (`IPV6_ADDRFORM`) is a separate bug and is not used by the published Android chains. For DirtyWrap (`CVE-2026-145930`, kTLS copy cursor), the fix `80a141905909` is in `6.1.195`, `6.6.165`, `6.12.122`, `6.18.68`, `7.3.9` and mainline `7.4-rc6`; it was disclosed on 2026-12-16 and the 5.10/5.15 long-term branches that it also affected were retired the same week, so no fix ships for them.

Other names use limited privilege escalation rather than KernelSU root: CVE-2024-31317 Zygote injection, CVE-2026-49881 `TLPE`, and DirtyInit's `u:r:init:s0` ADB shell. These are not bootloader unlock methods.

CVE records give the patch floors below. DirtyFrag and GhostLock also affect older branches.

| Kernel | DirtyFrag fixed | GhostLock fixed |
| --- | --- | --- |
| 5.10 | 5.10.255 | 5.10.261 |
| 5.15 | 5.15.205 | 5.15.212 |
| 6.1 | 6.1.171 | 6.1.175 |
| 6.6 | 6.6.138 | 6.6.140 |
| 6.12 | 6.12.87 | 6.12.86 |
| 6.18 | 6.18.28 | 6.18.27 |
| 7.0 | 7.0.5 | 7.0.4 |

Vendors backport fixes out of order and sometimes change a kernel without changing the version string, so treat these numbers as a hint. The loader's own vulnerability check decides.

For 5.4 kernels, public upstream DirtyFrag research is considered infeasible because `MSG_SPLICE_PAGES` arrived in 6.5. One [5.4-qgki research report](https://github.com/Jean7z/temporary-root-samsung-5.4-research) ([correction #42](https://github.com/fynks/awesome-temporary-root/issues/42)) observed `uid=0` on one exact Galaxy S21 Ultra build with a hardened fork. It is User Reported, Experimental and does not establish general 5.4 support or an upstream-supported mechanism.

</details>

| Term | Meaning |
| --- | --- |
| Soft reboot | Restarts Android services, not the kernel. Temporary root and module mounts remain. |
| Full reboot | Reloads the stock kernel and clears temporary root. `/data/adb` files may remain but do not load automatically. |
| Shizuku | A shell-level ADB service used by some loaders as a transport, not UID 0 root. |
| `adb root` | Works only on builds that allow it. |
| Virtual-root app | Sandboxes apps; it does not grant UID 0. |
| Boot-image install | Magisk, KernelSU, or APatch permanent installations require an unlocked bootloader. KernelSU late-load is temporary-root support, not a root method by itself. |

### Verify your device before running anything

Temporary root is not permanent root. Permanent root (Magisk, KernelSU or APatch installed to a boot image) requires an unlocked bootloader and survives reboots; temporary root lives only in RAM for the current boot and leaves the stock kernel untouched. A root shell alone is not a manager: some ports stop at UID 0, while others additionally late-load KernelSU so apps can use `su` and modules.

To check whether a report covers your phone, collect these values with ADB and compare them against the [device finder](docs/devices/index.md) (or the in-page ADB helper, which parses pasted output in your browser):

```sh
adb shell getprop ro.product.model
adb shell getprop ro.product.device
adb shell getprop ro.build.display.id
adb shell getprop ro.build.version.release
adb shell getprop ro.build.version.security_patch
adb shell getprop ro.vendor.build.version.release
adb shell uname -r
adb shell getconf PAGE_SIZE
```

Match the market name, exact model, codename, full firmware build, Android/vendor OS version, security patch, full kernel release (`uname -r`) and page size. A matching kernel version alone does not prove compatibility. Two phones on the same Android release can differ in kernel build, page size and vendor hardening. If a value is missing, treat it as unknown. Never share serial numbers or IMEIs when reporting results.

| Method family | What it gives | Typical outcome |
| --- | --- | --- |
| Root shell only | UID 0 process for the current boot | Shell commands work; no manager or app `su` unless a module is also loaded |
| KernelSU late-load | Manager-based root for the current boot | Apps can use `su`, modules load; cleared by a full reboot |
| Shizuku / ADB transport | Shell-level launchpad (UID 2000) | Not root by itself; the kernel exploit provides the escalation |


> [!WARNING]
> This runs privilege-escalation code in the kernel. Match the exact model, firmware build, and `uname -r`, back up data you cannot lose, and use only hardware you own or are authorized to modify.


---

## Supported devices

Match the full kernel release your phone reports. Two phones on the same Android release can differ in kernel build, page size, and vendor hardening, so a partial match is not enough. If a kernel or tool version is missing, treat it as unknown.

### Browse by brand

Device tables, status definitions, and per-brand compatibility notes live on dedicated pages:

| Brand / group | Loaders |
| --- | --- |
| [Samsung Galaxy](docs/devices/samsung.md) | Root My Galaxy, Root My Galaxy Next, Root My Galaxy Ultra, Root My Galaxy Extended, RootMyS24, GhostSam, SamTimer, GhostKey, GhostLock-Galaxy, UniRoot, ghostlock-a17, SM-A166W port, Galaxy A55 CVE-2026-98260 port, 1Root-S26 |
| [Google Pixel](docs/devices/pixel.md) | Root My Pixel, Chillet's Laboratory, LSPromise |
| [OnePlus](docs/devices/oneplus.md) | ghostlock-oneplus, Anchor, Root My Device (tqmane), Shark, OnePlus 16 PYB110 kit |
| [OPPO](docs/devices/oppo.md) | ghostlock-oneplus, Root My Device (Witaqua), Shark-en, uhidroot, Oplus Multi Root, LSPrivilege |
| [Realme](docs/devices/realme.md) | ghostlock-rmx5085, DirtyFrag, Shark |
| [vivo and iQOO](docs/devices/vivo.md) | RootMyVivo, DirtyFalg-vr, yuehong-privilege-assistant, GhostLock-X200, DirtyFrag, DFRoot, Shark-en, Use-After-Rebirth port, iQOO Z9 / vivo T3 port, Adreno port |
| [Xiaomi and Redmi](docs/devices/xiaomi.md) | ghostlock-oneplus, Root My Device (Witaqua), DirtyFrag, LSPrivilege, DFRoot, Chillet's Laboratory, Shark-en, XRING Wacom ports, CVE-2026-43499-popsicle |
| [ASUS](docs/devices/asus.md) | zenfone9-ghostlock |
| [Nothing](docs/devices/nothing.md) | Root My Device (tqmane), RebirthRoot (Use-After-Rebirth), LSPrivilege |
| [Honor](docs/devices/honor.md) | ANB Root, CVE-2026-98260-BRM-AN00, WysseTemp |
| [HMD and Nokia](docs/devices/nokia.md) | DFRoot |
| [Other brands](docs/devices/other-brands.md) | Huawei, Motorola, Lenovo, Sony, TECNO, Infinix, RedMagic, Sharp, and Boox ports plus LSPrivilege kernel profiles |
| [Amazon, NVIDIA, Meta, Meizu, PICO, Rokid, and TCL](docs/devices/other.md) | R0rt1z2/GhostLock, GhostLock NVIDIA Shield, Root My Device (Witaqua), Meizu 20 Pro / 21 / Note 16 Pro, PicoBox, Rokid RV101 GhostLock, Fire TV one-tap ports |

> [!WARNING]
> Chillet's Laboratory runs on the Pixel 7a started after first unlock (AFU) fail far more often: background apps and services can win the race. This repeats on `CP4A.261105.040.A1` after the earlier report. See [Google Pixel](docs/devices/pixel.md) for details.

See the [Supported Devices overview](docs/devices/index.md) for all brand pages in one index.

---

### Live upstream tables

These tables are maintained upstream and change more often than this README. Check your exact model, build, and `uname -r`. If they differ from this page, use the upstream table.


<details><summary>Click to show <strong>upstream loader tables</strong></summary>

| Project | Devices | Live support data |
| --- | --- | --- |
| [Root My Galaxy](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads) | Samsung Galaxy | [Payload list](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads#supported-payloads), [JSON](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads/blob/main/support/targets-v3.json) |
| [Root My Galaxy Next](https://github.com/rushiranpise/Root-My-Galaxy-Next) | Samsung Galaxy | [Fork payload feed](https://github.com/rushiranpise/Root-My-Galaxy-Payloads/blob/main/support/targets-v3.json) |
| [Root My Galaxy Ultra](https://github.com/xorpix/Root-My-Galaxy-Ultra) | Galaxy S26 Ultra | [S26 Ultra support rules](https://github.com/xorpix/Root-My-Galaxy-Ultra/blob/main/docs/S26-ULTRA-SUPPORT.md) |
| [Root My Galaxy Extended](https://github.com/igorcv88/Root-My-Galaxy-Extended) | Galaxy S25 series | [README support notes](https://github.com/igorcv88/Root-My-Galaxy-Extended#supported-devices) |
| [GhostSam](https://github.com/snothin/GhostSam) | Galaxy S22, S26, Z Fold8 | [Device list](https://github.com/snothin/GhostSam#supported-devices) |
| [SamTimer](https://github.com/yoro1836/SamTimer) | Samsung Galaxy (`CVE-2026-98260`) | [README target notes](https://github.com/yoro1836/SamTimer#overview) |
| [Time-My-Galaxy](https://github.com/MocLG/Time-My-Galaxy) | Samsung Galaxy (per-build PDA, `CVE-2026-98260` + DirtyFrag fallback) | [Build list](https://github.com/MocLG/Time-My-Galaxy#payloads) |
| [GhostLock-Galaxy](https://github.com/wxxsfxyzm/GhostLock-Galaxy) | Galaxy Z Fold6 | [Kernel list](https://github.com/wxxsfxyzm/GhostLock-Galaxy#registered-kernel-profiles) |
| [ghostlock-a17](https://github.com/mobilehackinglab/ghostlock-a17) | Galaxy A17 | [Target list](https://github.com/mobilehackinglab/ghostlock-a17#target) |
| [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto) | OnePlus, OPPO, Realme, iQOO, Motorola (`CVE-2026-98260`) | [Kernel-chain table](https://github.com/CYB3R0ID694/Shark-Moto#readme) |
| [ExtractKit](https://github.com/Subtle-profound/ExtractKit) | Honor / MagicOS calibration with six CVE chains (53361, 99235, 99491, 143204, 98260, 97935), plus on-device `boot.img` calibration for any of them | [Chain coverage](https://github.com/Subtle-profound/ExtractKit/blob/main/docs/COVERAGE.md) |
| [GhostLock-HonorFne](https://github.com/MSEDGE-CORE/GhostLock-HonorFne) | Honor 70 / 60 / 60 Pro | [README targets](https://github.com/MSEDGE-CORE/GhostLock-HonorFne#readme) |
| [Root My Pixel](https://github.com/alex193a/Root-My-Pixel) | Pixel 6 to 11 | [Build list](https://github.com/alex193a/Root-My-Pixel#supported-devices--build-profiles) |
| [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) (formerly TimerRoot) | Pixel 6 to 11, Samsung mode, selected Xiaomi/Redmi and imported vendor profiles | [Supported devices](https://github.com/MVN123123123123123/chillets-laboratory/blob/main/docs/supported-devices.md) |
| [ghostlock-oneplus](https://github.com/JoinChang/ghostlock-oneplus) | OnePlus, OPPO, Xiaomi | [Verified list](https://github.com/JoinChang/ghostlock-oneplus#supported-devices), [Infeasible layouts](https://github.com/JoinChang/ghostlock-oneplus#not-feasible-stack-layout-incompatible) |
| [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) | Nothing Phone (3a), OnePlus Pad 3 | [Nothing list](https://github.com/tqmane/Root-My-Device/blob/main/devices/nothing-phone-3a/README.md#supported-target), [Pad 3 list](https://github.com/tqmane/Root-My-Device/blob/main/devices/oneplus-pad-3/README.md#supported-target) |
| [Root My Device (Witaqua)](https://github.com/WitAqua-tools/Root-My-Device) | Xiaomi, OPPO, and Meta Quest | [Target list](https://github.com/WitAqua-tools/Root-My-Device-Payloads/releases/latest/download/targets-v2.json), [Notes](https://github.com/WitAqua-tools/Root-My-Device-Payloads#supported-targets) |
| [RootMyVivo](https://github.com/zenyxx-xd/RootMyVivo) | vivo and iQOO | [Catalog](https://github.com/zenyxx-xd/RootMyVivo-Payloads/blob/main/catalog/devices.json) |
| [DirtyFalg-vr](https://github.com/DONGDERS/DirtyFalg-vr) | vivo/iQOO (`vr.ko`) and GKI `5.10` to `6.18` | [LKM matrix and `libvrext.so` notes](https://github.com/DONGDERS/DirtyFalg-vr#readme) |
| [Shark-en](https://github.com/kpgc10kai/Shark-en) / [Upstream releases](https://github.com/Yunnijian/Shark-Releases) | OnePlus, OPPO, Realme, vivo, Xiaomi 18 Pro, Xiaomi 18 Pro Max, Xiaomi 18 Fold, Pad 7S Pro, and Pad 9 Pro Max; the fork closed new device requests and keeps OnePlus 12/13/15/16 and Find X9 Ultra updated. Shark-en 2.6.10 (2026-12-23) adds a verified OnePlus 12 `CPH2581` profile and upstream v2.6.35 the CPH2841, V2502W, Redmi K100 Pro Max and split 6.18 KMI chains | [Supported kernel chains](https://github.com/kpgc10kai/Shark-en#readme) |
| [yuehong-privilege-assistant](https://github.com/qq2070006042-create/yuehong-privilege-assistant) | Multi-method / vivo and iQOO | [Supported methods](https://github.com/qq2070006042-create/yuehong-privilege-assistant#readme) |
| [RootMyS24](https://github.com/NanoTurtle1145/root-my-s24) | Galaxy S24/S24 Ultra, Z Flip6, China Z Fold6 | [Verified and pending firmware lists](https://github.com/NanoTurtle1145/root-my-s24#支持设备) |
| [R0rt1z2/GhostLock](https://github.com/R0rt1z2/GhostLock) | Amazon Fire devices, TCL T653T02 | [4.14 default branch](https://github.com/R0rt1z2/GhostLock/tree/4.14), [5.4](https://github.com/R0rt1z2/GhostLock/tree/5.4), [4.4](https://github.com/R0rt1z2/GhostLock/tree/4.4), [5.10](https://github.com/R0rt1z2/GhostLock/tree/5.10), [5.15 TCL profiles](https://github.com/R0rt1z2/GhostLock/tree/5.15) |
| [LSPrivilege](https://github.com/LSPosed/LSPrivilege) (formerly GhostLock App) | Multi-brand `uname -r` profiles for GhostLock, plus the experimental DirtyWrap backend | [Profile list](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) |
| [CVE-2026-143204 (kpgc10kai)](https://github.com/kpgc10kai/CVE-2026-143204) | Use-After-Rebirth Android port: iQOO Neo12 `PD2618` and OnePlus 16 `PYB110` | [README status and evidence](https://github.com/kpgc10kai/CVE-2026-143204#status) |
| [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot) | Nothing Phone 2 `Pong` Use-After-Rebirth launcher | [Tested device](https://github.com/xplicit-dev/RebirthRoot#tested-on) |
| [WrapGate](https://github.com/canc3s/WrapGate) | DirtyWrap (`CVE-2026-145930`) CLI with read-only preflight gates | [README](https://github.com/canc3s/WrapGate/blob/main/README_EN.md) |

</details>

---

## Tools and managers

A temporary root setup needs a loader, a KernelSU-compatible manager, and whatever transport the loader uses. Some apps bundle all three.

### Exploit loaders and device-specific ports

| Tool | Method | Coverage / note |
| --- | --- | --- |
| [DirtyFrag](https://github.com/mitschud/DirtyFrag) | DirtyFrag | Samsung-focused; other vulnerable devices/KMIs may work, on-device; no Shizuku required |
| [DirtyFalg-vr](https://github.com/DONGDERS/DirtyFalg-vr) | DirtyFrag | Hardened DirtyFrag fork for vivo/iQOO (`vr.ko` tracepoint disarm via BTF or Rust `libvrext.so` boot/OTA extraction, `W1c` verification, `fsync` kmsg log, 8 LKMs `5.10` to `6.18`), on-device; no Shizuku required |
| [DirtyInit](https://github.com/combeng6th/DirtyInit) | `CVE-2026-43284` | XFRM ESP page-cache write via `IpSecManager`; patches `libbase.so` and gives an `init`-domain shell relay without a kernel module |
| [ghostlock-z3s](https://github.com/Sasni/ghostlock-z3s) | GhostLock | Galaxy S20 Ultra 5G (`SM-G988B`, `z3s`) port with a per-build `preload.so` for `G988BXXSNHYB1`; memory-only uid-0 shell |
| [s10-ghostlock](https://github.com/KippCodes/s10-ghostlock) | GhostLock | Galaxy S10 (`SM-G973U1`) port with a built-in superuser and Shizuku shell mode; one exact build tested, SELinux permissive while active |
| [DFRoot](https://github.com/diabl0w/DFRoot) | DirtyFrag | Broad, manager-agnostic, on-device |
| [DFReroot](https://github.com/polygraphene/DFReroot) | DirtyFrag (second-stage) | Persists a system-UID app in `packages.xml` after an initial temporary root so subsequent boots run DirtyFrag directly; tested Galaxy S26 One UI 8.5; author recommends DFRoot for simpler use |
| [LSPromise](https://github.com/LSPosed/LSPromise) | `CVE-2026-49881` + DirtyFrag | Android 17 `untrusted_app` -> KernelSU chain without Shizuku; Pixel 10 initial Android 17 release tested (pre-`2026-09-01` SPL); fails on Pixel 6a / `6.1.xxx-android14` |
| [yuehong-privilege-assistant](https://github.com/qq2070006042-create/yuehong-privilege-assistant) | Multi-method | Multi-method launcher (`roro.stellar.yuehong`, Android 10+, arm64) integrating Stellar wireless debugging, `DirtyFalg-vr`, GhostLock, GhostKey, and vivo/iQOO wired OTG mode |
| [Shark-en](https://github.com/kpgc10kai/Shark-en) / [Upstream releases](https://github.com/Yunnijian/Shark-Releases) | 98260 / 99491 UAF | One-tap temp root with hot manager switching (KernelSU, KernelSU-Next, BakaSU, SukiSU Ultra, SukiSU Nova, YukiSU, FinaSU) over Shizuku/Stellar or wireless ADB, across per-device chains (`6.1.157`, `6.6.118`, `6.12.38`, `6.12.58`, `6.12.69`, `6.18.21`) on OnePlus, OPPO, Realme, vivo and Xiaomi. 2.6.10 (2026-12-23, versionCode 20610) adds a verified OnePlus 12 `CPH2581` GLO profile (`CPH2581_16.0.3.500(EX01)`, `6.1.118-android14-11-o-g64180ab070e5`; 3/3 clean boots, KernelSU Next v3.4.2, SUSFS off) and freezes the target list to OnePlus 12/13/15/16 and Find X9 Ultra. Two chains stay unstable: Find X9 Ultra `CPH2841` (`CVE-2026-99491`) can reboot the whole device, and vivo X300 Pro `V2502W` booted 25 of 28 cold runs with one SukiSU Ultra panic. Upstream v2.6.35 splits the `android17-6.18-kg5`/`-kg6` KMIs for FinaSU 2.0.6 and SukiSU Nova 3.0.0 and adds Redmi K100 Pro Max (`songyuan`) and OnePlus Ace 7 Pro `17.0.2.301` |
| [UniRoot](https://github.com/kuuky29/UniRoot) | DirtyFrag + GhostLock | Samsung Galaxy, on-device; V5 is DirtyFrag-first with an in-app `ksud` patcher and no Shizuku, while the classic GhostLock path is retained; Galaxy A15 4G confirmed |
| [GhostSam](https://github.com/snothin/GhostSam) | Both | Galaxy S22, S26, Z Fold8, ADB; the upstream repository is `snothin/GhostSam`, and `MocLG/GhostSam` is a fork with the same description |
| [GalaxyCrash](https://github.com/RemiPelloux/GalaxyCrash) | DirtyFrag | Stability fork of DirtyFrag for Galaxy devices; one `SM-S948B` build verified, reboot clears root |
| [Samsung Root Kit](https://github.com/shangu2003/SamsungRootKit) | DirtyFrag + GhostLock | Offline Samsung toolbox: DirtyFrag first, GhostLock fallback, then DFReroot persistence; per-model firmware counts, no hardware run claimed |
| [Samsung Root Managers](https://github.com/thecaticorn01/Samsung-Root-Managers) | KernelSU-Next + BakaSU + FinaSU | Continuously rebuilt Samsung managers with `ksud` and `.ko` for LKM late-load on `SM-S948U1` |
| [root-my-s23](https://github.com/zxsos/root-my-s23) | GhostLock | Galaxy S23 (`SM-S9110`) boot-time re-arm: re-runs `CVE-2026-43499` and the KernelSU late-load without a PC |
| [Time-My-Galaxy](https://github.com/MocLG/Time-My-Galaxy) | 98260 UAF | Samsung `CVE-2026-98260` Shizuku launcher that downloads a signed per-build bundle keyed on `ro.build.version.incremental` |
| [galaxyxr-root](https://github.com/booinspace/galaxyxr-root) | DirtyFrag | Galaxy XR (`SM-I610`) AZJ2 build with a locally built DirtyFrag helper and KernelSU GXR manager |
| [KsuLateLoad](https://github.com/NanoTurtle1145/KsuLateLoad) | 98260 UAF | One-tap KernelSU late-load helper over Shizuku |
| [oppo-jailbreak](https://github.com/tw0m8/oppo-jailbreak) | GhostLock | App `RootNow`; field-tested on a retail OPPO Find X8s (`PKT110`, ColorOS 17) |
| [findn2-ksu-chain](https://github.com/pubglite55/findn2-ksu-chain) | GhostLock | OPPO Find N2 (`PGU110`, `5.10.236`/`5.10.246`): futex-PI write, cred overwrite, self-built KernelSU LKM, SELinux stays Enforcing |
| [infinitylock-app](https://github.com/kailashrs/infinitylock-app) | 98260 UAF | vivo X200 Ultra (`V2454A` / `PD2454`) Shizuku launcher with firmware+kernel pairing and an optional one-attempt-per-boot mode |
| [CVE-2026-98260-Asteroids](https://github.com/arkylin/CVE-2026-98260-Asteroids) | 98260 UAF | Nothing Phone (3a) / (3a) Pro on `6.1.172`; patches KernelSU `.ko` symbols before `finit_module` |
| [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto) | 98260 UAF | Multi-brand Shark fork with the kernel-chain table extended to Motorola |
| [OnePlus Pad 3 CVE-2026-64560 port](https://github.com/youssefnoser/opd2415-6.6.118-cve-2026-64560-ksu) | `CVE-2026-64560` | Experimental exact-build `OPD2415` port; KernelSU late-load, race may freeze or panic |
| [cve-2026-64560-rmx6699](https://github.com/totsiaw/cve-2026-64560-rmx6699) | `CVE-2026-64560` UAF | realme RMX6699 (`6.6.118`, Android 17); another POSIX CPU timer use-after-free |
| [LSPrivilege](https://github.com/LSPosed/LSPrivilege) (formerly GhostLock App) | GhostLock + DirtyWrap | Multi-brand `uname -r` profiles, on-device/Shizuku. It keeps the exact-`uname -r` GhostLock backend and adds an experimental `CVE-2026-145930` DirtyWrap backend matched on KMI/`SUBLEVEL` ranges, which upstream says is not cold-device verified. The `pre-release` channel shipped a 5.10.209 `matisse` (Redmi K50 Pro) profile. User-reported success on the Redmi Note 14 4G with v1.2 (then named GhostLock App) |
| [Root My Galaxy](https://github.com/BuSung-dev/Root-My-Galaxy) | GhostLock | Selected Galaxy builds, on-device/Shizuku |
| [Root My Galaxy Next](https://github.com/rushiranpise/Root-My-Galaxy-Next) | GhostLock + DirtyFrag | Independent fork of Root My Galaxy; KernelSU, KernelSU-Next, and BakaSU (ReSukiSU) payload flavours, on-device/wireless ADB/Shizuku |
| [Root My Galaxy Ultra](https://github.com/xorpix/Root-My-Galaxy-Ultra) | GhostLock + DirtyFrag + 99491 | Fork of Root My Galaxy Next for Galaxy S26 Ultra (`m3q`), on-device/Shizuku; KernelSU, KernelSU-Next, BakaSU, KowSU and SukiSU Nova managers. 1.5.7 (2026-12-26) fixes the Exynos S26/S26+ `CVE-2026-99491` path (`SM-S942N` / `S942NKSU7ZZLF`), makes all five backends skip the Exynos `stop_machine` hang by patching through a Samsung RKP kprobe on `s5e9965`, adds validated `S9480ZHS6BZL3` support, and ships an unvalidated Galaxy Z Fold 7 candidate |
| [Root My Galaxy Extended](https://github.com/igorcv88/Root-My-Galaxy-Extended) | GhostLock + 98260 UAF | Fork of Root My Galaxy for Galaxy S25 series (`SM-S931B`, `SM-S936B` unvalidated, `SM-S937B` `CZF1`, `SM-S938B` `CZG3`/`CZZI4` One UI 9 beta), on-device/Shizuku |
| [SamTimer](https://github.com/yoro1836/SamTimer) | 98260 UAF | Samsung Galaxy `CVE-2026-98260` Shizuku app -> KernelSU-Next 3.4.2 (`ksud-next-generic-kdp`), auto-root + safe-boot module disabler; tested `SM-S921N` (`6.1.162`, One UI 9); the earlier `Leo141212/SamTimer` copy publishes the same app (checked 2026-12-17) |
| [Time-My-Galaxy](https://github.com/MocLG/Time-My-Galaxy) | 98260 UAF + DirtyFrag fallback | Per-build Samsung PDA payloads (`CVE-2026-98260` timerfd + KernelSU / KernelSU-Next late-load; DirtyFrag fallback on non-6.1 kernels); signed bundle per build |
| [CVE-2026-98260-My-A55](https://github.com/minhmc2007/CVE-2026-98260-My-A55) | 98260 UAF | Galaxy A55 5G (`SM-A556E`, `6.1.162-android14-11`); upstream reports uid-0 / KernelSU and warns of panic risk unless soft-rebooted after a successful run |
| [GhostKey](https://github.com/Feiman55/CVE-2026-98260-GhostKey) | 98260 UAF | `CVE-2026-98260` Shizuku + NDK app, version `1.1.5`, with exact-`uname -r` built-in profiles, `boot.img` profile parsing, and KernelSU staging; no GitHub Releases and no documented Samsung run |
| [Root My Pixel](https://github.com/alex193a/Root-My-Pixel) | GhostLock | Pixel 6 to 11, Shizuku; retries common. 1.6 (versionCode 15, 2026-12-26) adds build support for every kernel-6.1 Pixel build and rebuilds all 172 payloads; Pixel 11, 10 and 10a builds are listed through the October 2026 patch, and `🚫 PATCHED` entries ship no payload |
| [Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory) | 98260 UAF | Pixel 6 to 11 (4 KB and 16 KB profiles), Samsung mode, and selected Xiaomi/Redmi/OPPO/realme/Meizu kernels, Shizuku; Pixel 7a and 9a have documented hardware runs, most other profiles are QEMU-only; exact `uname -r`, page size, and on Samsung the model, are required. Rolling `beta` assets were refreshed 2026-11-24; post-2026-11-22 work sits on the unmerged `beta-test` branch |
| [RootMyVivo](https://github.com/zenyxx-xd/RootMyVivo) | GhostLock + DirtyFrag | vivo/iQOO GhostLock and DirtyFrag targets, Shizuku/ADB |
| [Root My Device (Witaqua)](https://github.com/WitAqua-tools/Root-My-Device) | GhostLock | Xiaomi 17T Pro, 14T Japan, Quest 3, on-device |
| [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) | GhostLock | Nothing Phone (3a), OnePlus Pad 3, Shizuku |
| [RootMyS24](https://github.com/NanoTurtle1145/root-my-s24) | GhostLock + 98260 UAF | Selected Galaxy S24/S24 Ultra, Z Flip6, Z Fold6 CN builds, Shizuku/ADB; see exact target notes |
| [GhostLock-Galaxy](https://github.com/wxxsfxyzm/GhostLock-Galaxy) | GhostLock | Galaxy Z Fold6 SM-F9560, ADB/Shizuku |
| [ghostlock-oneplus](https://github.com/JoinChang/ghostlock-oneplus) | GhostLock | OnePlus, Xiaomi, OPPO, ADB |
| [GhostLock-for-OnePlus](https://github.com/p2p3p/GhostLock-for-OnePlus) | GhostLock | Ace 6T, OnePlus 15 PLK110, ADB |
| [ghostlock-a17](https://github.com/mobilehackinglab/ghostlock-a17) | GhostLock | Galaxy A17 SM-A175F, ADB; shell only |
| [R0rt1z2/GhostLock](https://github.com/R0rt1z2/GhostLock) | GhostLock | Amazon Fire devices and TCL T653T02, ADB; 4.14 is the default branch, with 5.4, 4.4, 5.10, and 5.15 branches for other targets; choose the exact kernel branch |
| [GhostLock NVIDIA Shield](https://github.com/cyberbalsa/GhostLock-NVIDIA-Shield-9.2.4) | GhostLock | Shield TV Pro 2019, ADB; no `su` |
| [cve-2025-21479_iqooneo8](https://github.com/Qingizi7/cve-2025-21479_iqooneo8) | Adreno GPU | iQOO Neo8 SM8475 on `5.10.198`, ADB; pre-Jun-2025 GPU |
| [GhostLock-X200](https://github.com/xiaohj233/ghostlock-x200-root) | GhostLock | vivo X200 PD2415 b57, PC or companion app |
| [ANB Root](https://github.com/Chuniex-0631/honor-anb-an00-root) | GhostLock | HONOR 80 Pro Flat ANB-AN00, Shizuku; single MagicOS build; signing-key migration |
| [WysseTemp](https://github.com/chipupelasmolokom9-ops/honor-temp-root) | 98260 UAF | HONOR Pad 10 HEY3-W00, Shizuku/ADB; `libksud.so late-load --kmi android13-5.15`; one exploit run per boot, do not `ksud unload` |
| [Redmi K70 Pro temp root](https://github.com/Berge520/redmik70pro) | MIUI service | Redmi K70 Pro (manet), HyperOS 3/Android 16, PC + ADB/fastboot |
| [ghostlock-s26](https://github.com/snothin/ghostlock-s26) | GhostLock | Galaxy S26 series, ADB; merged into GhostSam |
| [IonStackQuest3](https://github.com/F-19-F/IonStackQuest3) | GhostLock | Quest 3 listed incrementals, ADB; newer builds patched |
| [DirtyInit](https://github.com/combeng6th/DirtyInit) | DirtyFrag | Samsung devices with the page-cache write bug, ADB; hooks `init` (`u:r:init:s0`) for a `dirtyinit` socket shell, not KernelSU/`su` |
| [CVE-2026-43499-root-KernelSU](https://github.com/woshimaniubi8/CVE-2026-43499-root-KernelSU) | GhostLock | Generic `preload.so` port with an embedded `ksud` started in late-load mode; `target.h` is generated from `boot.img` plus `xbl_config`/`vendor_boot` images or from an ADB profile dump. Upstream marks `rodin` verified and the other `src/targets/*` entries reference-only (checked 2026-12-05) |
| [uhidroot](https://github.com/aapplle/uhidroot) | `CVE-2026-99491` + `CVE-2026-98499` | OPPO/OnePlus/realme app for SM8750, SM8850 and 8ee6 builds: offline `boot.img` calibration, a Wacom `touch_input` UAF, and an `oplus_secure_guard_new` unload step before `ksud` late-load. v1.4.2 (2026-12-16) reports OnePlus 13 on-device and the remaining rows as offline-calibrated; the README counts 35 built-in kernel builds, `docs/supported-devices.md` counts 39 |
| [1Root-S26](https://github.com/jonrazta89/1Root-S26) | `CVE-2026-99491` + 98260 | Galaxy S26 family and A36 Shizuku app, now 3.0 (2026-12-22). The rewrite is automation-first: profiles for several devices across `6.1`, `6.6`, `5.15` and `6.12` OneSU LKMs, kernel-version fallback, and a verification dialog that exports a `.txt` report. Upstream lists four tested `SM-S948` builds on One UI 9.0 and 9.5 Beta 3 and marks every other model untested, including the `SM-X920` and `SM-X230` tablets; v2.1/v2.2 add unverified `SM-F971U`, `SM-S936U`, `SM-S928B`, `SM-S926B` and `SM-S947B` profiles that pair `CVE-2026-98260` with `CVE-2026-99491` (checked 2026-12-27) |
| [CVE-2026-99491 (Yunnijian)](https://github.com/Yunnijian/CVE-2026-99491) | `CVE-2026-99491` + `CVE-2026-98499` | Reference port with probe tools: OnePlus 16 `PYB110` on `6.18.21` and iQOO 15 `PD2505` on `6.12.58`; shell-domain LPE, KernelSU LKM late-load, SELinux restored to Enforcing (checked 2026-12-17) |
| [Oplus Multi Root](https://github.com/touchscale/Oplus-Multi-Root) | `CVE-2026-99491` / `CVE-2026-98260` | OPPO/OnePlus/realme APK, now `3.02-multi` (versionCode 363, `com.littlecodesauce.oplusroot`, checked 2026-12-27), that runs either chain over Shizuku or its own wireless-ADB pairing and then loads the selected manager's LKM. Nine managers are selectable: KernelSU, KernelSU Next, BakaSU, SukiSU Ultra, YukiSU, SukiSU Nova, FinaSU, MilkSU and 7kimisu. The 98260 `6.1` series uses a two-stage `timerpf` path that polls `/proc/modules` for `KSU_LOADED` and `ROOT_SHELL_OK`. The manager is installed separately, and root lasts until reboot |
| [IonStack-S22U](https://github.com/sarabpal-dev/IonStack-S22U) | GhostLock | Samsung `5.10` GKI chain for Qualcomm and Exynos with per-build target profiles for S22, S22+, S22 Ultra and Tab S8 Ultra; PC/ADB, and `PROJECT=<target>` must match the firmware build. Upstream ships profiles and screenshots, not a hardware-status table |
| [ic-timer-lpe](https://github.com/kzktor/ic-timer-lpe) | `CVE-2026-98260` | vivo/iQOO `6.1.145` timer LPE (archived): shell to uid 0 or KernelSU late-load, with the KASLR slide derived from the timer call site instead of kallsyms and offsets parsed from the device's own image |
| [iQOO 12 TimerRoot port](https://github.com/Rachamchen/CVE-2026-99491-iQOO12-10.5-port) / [iQOO Neo 9S Pro+ port](https://github.com/Denisboi/CVE-2026-99491-PD2403-port) | `CVE-2026-99491` | Third-party TimerRoot adaptations for vivo `6.1.172` builds. The iQOO 12 `PD2307` port reports a hardware run on `17.3.10.5` (2026-12-02) that lands in `u:r:hal_bspservice_default:s0`, not `u:r:ksu:s0`, so modules and `su` are not part of that result |
| [GTPro-TempRoot](https://github.com/xiaoyuyu6420/GTPro-TempRoot) | `CVE-2026-99491` | HONOR GT Pro `PPG-AN00` on MagicOS `11.0.0.125` and `6.6.139-android15-8-g160d27909d27-abogki586174352-4k` only, with an exact-`uname -r` gate. Upstream records 2026-12-07 and 2026-12-08 runs but says the final binary's fresh-boot first-load path is still untested |
| [KSU Root (Redmi K90 Max)](https://github.com/wanwuzhishi/ksu-root) | 98260 UAF | Redmi K90 Max (`prague`) one-tap app for OS4.0.0.14 through OS4.0.7.0; v1.2.0 moved from `CVE-2026-64560` to the `CVE-2026-98260` timer window, and the README names v1.2.10 as current |
| [ROOTBEER-Lantern](https://github.com/mlsplays/ROOTBEER-Lantern) | 98260 UAF | Meta Quest 3 and 3S port of the timer chain; no manager handover is claimed upstream |
| [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot) | 143466 / 143204 UAR | In-memory launcher for the TCP Use-After-Rebirth chain, now v1.2.1 (versionCode 18). It offers two methods: `CVE-2026-143466` is the new default and needs no boot-settle or CPU-load gate, while `CVE-2026-143204` keeps the 120 s boot-settle and CPU-load readiness gates. v1.2.1 moves the open trigger sockets to a root-owned holder, so root survives stopping Shizuku or turning off USB debugging until the next reboot. Shizuku entry, up to eight race passes, and a SU-manager handoff (`libksud.so late-load`); tested on a Nothing Phone 2 (`Pong`) on `5.10.252`, and a failed pass needs a reboot (checked 2026-12-27) |
| [CVE-2026-143204 (kpgc10kai)](https://github.com/kpgc10kai/CVE-2026-143204) | 143204 UAR | Android/arm64 port of the same bug with two recorded targets: iQOO Neo12 `PD2618` from the `shell` domain (22 race tries, 11/11 hits, FinaSU `libksud.so` late-load) and OnePlus 16 `PYB110` from `untrusted_app` (selinux `enforcing` cleared through a 512 B `ctl_buf` reclaim, `call_usermodehelper` helper). Later panics and the decoy guard are documented per run (checked 2026-12-22) |
| [CVE-2026-143204-UAR-Android](https://github.com/xplicit-dev/CVE-2026-143204-UAR-Android) | 143204 UAR | Porting template for the same chain with zeroed symbol addresses and offsets, a checklist and the upstream race trigger; refuses to run until the parameters are filled in (checked 2026-12-22) |
| [WrapGate](https://github.com/canc3s/WrapGate) | DirtyWrap 145930 | Go CLI for the kTLS page-cache write, driven over ADB with 16 read-only preflight gates (architecture, kernel branch, patch status, `RANDSTRUCT`, SELinux policy, log buffer) that refuse to run when a check fails; memory-only, no partition writes (checked 2026-12-22) |
| [TimerRoot-Next](https://github.com/laobinggunzhao-lab/TimerRoot-Next) | 98260 UAF | Config-driven fork of TimerRoot: offsets, `timer_site` and `task_cred_off` load from a profile, profiles can be derived from `boot.img` on-device or with the `tools/derive` scripts, and an ADB client path works without Shizuku (checked 2026-12-22) |
| [MuraByte](https://github.com/murordev/MuraByte) | 98260 UAF | Material You one-tap Pixel app (also lists Samsung, OnePlus, OPPO, realme, Xiaomi, vivo and HONOR profiles) that bundles the timer binary, 218 `uname -r` profiles, Shizuku and KernelSU in one APK; profile matching also checks page size and, on dirty/Samsung builds, device identity. v1.0.8 (2026-12-26) adds a Nothing Phone (3a) / (3a) Pro profile on `6.1.172-android14-11-g4538f521463f-ab16467005` (checked 2026-12-27) |
| [DWRoot](https://github.com/Zektopic/DWRoot) | DirtyFrag + DirtyWrap + DirtyClone + GhostLock | Multi-exploit APK with an explicit selector (DF, DW, DC, GL; `Auto` tries DF then DW then DC then GL). It also carries DirtyClone (`CVE-2026-43503`) as a selector option, so one APK spans DF, DW, DC and GL, and it adds two non-GKI paths: Samsung `SM-M215F` on `M215FXXU2BUG2` (`4.14.113-21183318`) loads KernelSU while SELinux still reports Enforcing, and HMD Nokia 5.4 on `00WW_3_46F` (`4.19.157-perf`) gets a no-module root daemon on `@dwrootd`. 88 bundled LSPrivilege GhostLock profiles, `5.10`-`6.18` (checked 2026-12-27) |
| [CVE-2026-99491 (R0rt1z2)](https://github.com/R0rt1z2/CVE-2026-99491) | `CVE-2026-99491` | Static aarch64 `wacown` binary driven over adb for Amazon Fire tablets and the 2026 Alexa tablets: Wacom HID UAF, credential patch, then KernelSU on 6.x kernels, or `su` on adbd's `PATH` plus a root daemon otherwise. Six device profiles keyed on exact `uname -r`: the `6.1`/`6.6` Alexa builds take KernelSU, while the `5.4`/`5.10` Fire builds get `su` on the adb shell's `PATH` plus a root daemon rather than a manager (checked 2026-12-27) |
| [Root My Android](https://github.com/lyu323/android-multikernel-one-tap-root) | GhostLock + Shark-en + DirtyFrag | Combined client that picks a route from `uname -r`: 77 exact GhostLock `.conf` profiles, 42 prebuilt Shark-en runners (`6.1`-`6.18`, 98260/99491) and a DirtyFrag LKM path for GKI `android12-5.10` to `android17-6.18` (the `6.1` branch is gone), with vivo `vr.ko` disarm and per-run logs. v2.3.2 adds a manager switcher (SukiSU Ultra/Nova, KernelSU Next, ReSukiSU/BakaSU, SuperManager) and rebuilds `libk66118.so` with per-build profiles to reach 16 Shark `6.6.118` releases, including Xiaomi 15T Pro, Redmi Note 17 5G, OPPO K15 Pro, Find X8 Ultra and Find X10 E, Xiaomi 15, K80 Pro, OnePlus 13 and Find X8. The same README and build are also published as `NettixDev-ctrl/RootMyAndroid` (checked 2026-12-27) |
| [HonorTempRoot](https://github.com/LJ6776/HonorTempRoot) | 99491 / 98260 / 53361 | Honor research app (`com.aap.temproot`), now v2.60 (version 152): kernel list and per-CVE views folded into one picker, wireless-ADB pairing without Shizuku, KernelSU-family handoff and a 10-second soft-reboot prompt after success. 2.54 sets `CAP_SYS_MODULE` in `cap_bset` to clear `caps eff=0` / `finit_module EPERM`, 2.55 adds an exec watchdog, 2.56 to 2.59 fix wireless-debug switch timing and add a local port-scan fallback (30000-50000) when Shizuku is off, and 2.60 writes port-scan results to the run log (checked 2026-12-27) |
| [ExtractKit-99491](https://github.com/Subtle-profound/ExtractKit-99491) | 99491 | ExtractKit branch for the Wacom chain (`9.457`): boot-image calibration to a ~3 KB profile, `real_cred`/`tracefs`/`no-tracefs` branches, and shareable profiles for the same build (checked 2026-12-22) |
| [Help Root](https://github.com/80290457/helproot) | Multi-method | v1.6.74 launcher with six routes (GhostLock VR, GhostKey, payload pool, uhidroot, Shark-Moto, DirtyFrag VR) and a kernel-keyed library; the APK is distributed only through netdisk links, so its provenance cannot be checked here (checked 2026-12-22) |
| [XRING-KSU](https://github.com/ChaYeWuu/XRING-CVE-2026-99491) | 99491 | XRING O1 family (`violin`, `jinghu`, `dijun`) Wacom chain with five manager variants (KernelSU, KernelSU Next, SukiSU, SukiSU Nova, 7kimisu) and a hard kernel-suffix gate (checked 2026-12-22) |
| [KAIROS-KSU (prague)](https://github.com/ChaYeWuu/prague-CVE-2026-99491) | 99491 | REDMI K90 Max (`prague`) and K Pad 2 (`yili`) exact-build chain: 8-byte Wacom write, cred and AVC-cache writes, then `finit_module`; do not re-run while the module is loaded (checked 2026-12-22) |

DirtyFrag's latest checked release is [v1.19](https://github.com/mitschud/DirtyFrag/releases/tag/v1.19). It stages `ksud` from the selected manager's `libksud.so`. Samsung requires diabl0w's KernelSU build. Other devices can use the managers upstream names. Since v1.17, LKM selection uses the kernel's GKI level and vendor Android release rather than the marketing Android version. Read the run log and stop if the kernel has no supported module.

### Kernel module sets

<details>
<summary>Click to show <strong>which kernel modules each loader ships</strong></summary>

<br>

GhostSam ships one DirtyFrag module per KMI and marks its set as follows. DirtyFrag also builds modules per KMI. Its repository contains the prebuilt set. These are upstream module statuses, not verification labels from this repository. The KMI is not the full target. Two phones on the same KMI can still differ in kernel build, page size, and vendor hardening.

| KMI | Status | Notes |
| --- | --- | --- |
| `android12-5.10` | Tested | |
| `android13-5.10` | Untested | |
| `android13-5.15` | Tested | |
| `android14-5.15` | Untested | |
| `android14-6.1` | Partial | Kernels up to 6.1.71; later 6.1 builds are not supported by this module. |
| `android15-6.6` | Tested | |
| `android16-6.12` | Tested | |
| `android17-6.18` | Untested | |

</details>

Other device-specific ports:

- [CVE-2026-98260-Xiaomi-17-Pro-Max](https://github.com/starriv/CVE-2026-98260-Xiaomi-17-Pro-Max) for Xiaomi 17 Pro Max (`popsicle`, `6.12.69`, HyperOS `OS4.0.4.0` to `OS4.0.6.0`).
- [xring-CVE-2026-98260-OS4.0](https://github.com/ChaYeWuu/xring-CVE-2026-98260-OS4.0) for the XRING O1 family (`violin`, `jinghu`, `dijun`) on two `6.18.21` kernels.
- [cve-2026-98260-tb710fu](https://github.com/aoxzh/cve-2026-98260-tb710fu) for Lenovo Tab Pro GT (`TB710FU`, `6.1.128`) and [tb320fc-temp-root](https://github.com/armyja/tb320fc-temp-root) for the Lenovo Legion Y700 (`TB320FC`, `5.10.209`).
- [GhostLock-Honor90-REA-AN00](https://github.com/anVzdGFtb25/GhostLock-Honor90-REA-AN00), [honor90-ghostlock](https://github.com/cyrrp/honor90-ghostlock), [GhostLock-HonorFne](https://github.com/MSEDGE-CORE/GhostLock-HonorFne), [magic5-one-click-root](https://github.com/Sakuramoe233/magic5-one-click-root), [honor-ldy-an00-ghostlock](https://github.com/iodn/honor-ldy-an00-ghostlock), [CVE-2026-98260](https://github.com/woshigenm/CVE-2026-98260) (MagicPad3 Pro), [honor-pad9-ghostlock](https://github.com/vexpaer/honor-pad9-ghostlock), and [HOneClick](https://github.com/superboyyy/HOneClick) for Honor devices.
- [GhostLock-P50Pro-JAD-AL00](https://github.com/anVzdGFtb25/GhostLock-P50Pro-JAD-AL00) and [GhostLock-MatePad11](https://github.com/natsuu233/GhostLock-MatePad11) for Huawei devices.
- [xperia1vi-root](https://github.com/RetributionByRevenue/xperia1vi-root), [zenfone9-root](https://github.com/RamenFast/zenfone9-root), [humane-aipin-ghostlock](https://github.com/TheAndersMadsen/humane-aipin-ghostlock), [make-it-root](https://github.com/DarkDevil-937/make-it-root) and [ghostlock-firetv-tank](https://github.com/Anezium/ghostlock-firetv-tank) for Sony, ASUS, Humane, and Fire TV targets.
- [matisse-public](https://github.com/ihamn/matisse-public), [redmi-k50-temp-root](https://github.com/noctide/redmi-k50-temp-root), [redmi-pad-se-87-root](https://github.com/nestchao/redmi-pad-se-87-root), [REDMI_Root](https://github.com/d16ug-a1l/REDMI_Root), and [fuxi-temp-root](https://github.com/realskyrin/fuxi-temp-root) for Xiaomi, Redmi, and POCO builds outside the upstream feeds.
- [ghostlock-emerald](https://github.com/datfooldive/ghostlock-emerald) for POCO M6 Pro 4G.
- [zenfone9-ghostlock](https://github.com/CKwasd/zenfone9-ghostlock) for ASUS Zenfone 9.
- [ghostlock-rmx5085](https://github.com/Nixbones/ghostlock-rmx5085) for Realme GT 7T.
- [Meizu 21 GhostLock](https://github.com/ymh001/meizu21-ghostlock-root) for Meizu 21, and [meizu20pro-temp-root](https://github.com/h5hg6vy8nt-hue/meizu20pro-temp-root) for Meizu 20 Pro (`meizu_20Pro_CN`, Flyme `12.6`/`12.7`, `5.15.119`).
- [iQOO Z9 / vivo T3 port](https://github.com/ankitrawatgit/iQOO-Z9_5G-vivo-T3_5G-Root-GhostLock) for iQOO Z9 5G and vivo T3 5G.
- [ghostlock-xringo1](https://github.com/ayyy7128/ghostlock-xringo1) for XRING O1 on `6.6.77` and `6.6.118`.
- [SM-A166W port](https://github.com/jojobear691/SM-A166W-DZG1-Temporary-Root) for Galaxy A16 5G.
- [OnePlus 16 PYB110 kit](https://github.com/AzirX1337/CVE-2026-98260-OnePlus16-PYB110-Jailbreak) for OnePlus 16 (`PYB110`, `6.18.21` ColorOS 17 / Android 17, `CVE-2026-98260` -> KernelSU or FinaSU).
- [HONOR Win2 BRM-AN00 port](https://github.com/sganggs/CVE-2026-98260-BRM-AN00) for HONOR Win2 (`BRM-AN00`, `6.18.21` MagicOS 11 / Android 17, `CVE-2026-98260` -> BakaSU).
- [CVE-2026-43499-popsicle](https://github.com/x-spy/CVE-2026-43499-popsicle) for Xiaomi 17 / Pro / Ultra (`6.12.23`, `CVE-2026-43499`; caveat: new apps crash after exploit until reboot).
- [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260) for OPPO Find X7 (Dimensity 9300, `6.1.157`), OnePlus PKX110/PLZ110 and 13T, Xiaomi MIX Fold 4 (`goku`), and Honor Magic V5 (`MBH-LGRP1`) (exact-kernel `CVE-2026-98260` timer LPE; single binary, profile matched by `/proc/version`).
- [qunbot/ghostlock54-OPPO-Reno7-5G](https://github.com/qunbot/ghostlock54-OPPO-Reno7-5G) for OPPO Reno7 5G (`PFJM10`, `5.4.254-qgki`, Android 13, GhostLock `CVE-2026-43499`).
- [k-o-n-t-o-r/ghostlock-sm-g990b](https://github.com/k-o-n-t-o-r/ghostlock-sm-g990b) for Galaxy S21 FE 5G (`SM-G990B`, `G990BXXSLIZH2`, `5.4.289-qgki`).
- [sm-s936b-cve-2026-98260](https://github.com/k-o-n-t-o-r/sm-s936b-cve-2026-98260) for Galaxy S25+ (`SM-S936B`, `S936BXXUDDZJB`, `6.6.127`).
- [Dounx/pico-box](https://github.com/Dounx/pico-box) for PICO Space Pro (`B3110` / `swan`, `6.12.58-android16-6`, `CVE-2026-99491` temp root + KernelSU late-load).
- [AlingQ/Meizu-Note16Pro-TempRoot](https://github.com/AlingQ/Meizu-Note16Pro-TempRoot) for Meizu Note 16 Pro (Flyme 12.0.2.4A, `6.1.112-android14-11-maybe-dirty`, `CVE-2026-98260`).
- [wonjj6768/Lenovo-TB365FC-GhostLock-CVE-2026-43499](https://github.com/wonjj6768/Lenovo-TB365FC-GhostLock-CVE-2026-43499) for Lenovo TB365FC (ZUXOS / Android 16, `5.15.170`, GhostLock + KernelSU LKM).
- [KrisTHL181/diting-temp-root](https://github.com/KrisTHL181/diting-temp-root) for Redmi K50 Ultra (`diting` / 22081212C, `5.10.246-android12-9`, `CVE-2026-99491` + KernelSU late-load).
- [ChaYeWuu/prague-CVE-2026-98260-OS4.0](https://github.com/ChaYeWuu/prague-CVE-2026-98260-OS4.0) for REDMI K90 Max (`prague` / 2604FRK1EC, `OS4.0.5.0.XAACNXM`, `CVE-2026-98260`).
- [zhubaohe123/ghostlock-kit-v2](https://github.com/zhubaohe123/ghostlock-kit-v2) for iQOO Neo9S Pro (`V2339FA` / PD2339, MT6989, `6.1.145-android14-11-maybe-dirty`, GhostLock `CVE-2026-43499`).
- [askyh-aa/ROL-W60-temp-root](https://github.com/askyh-aa/ROL-W60-temp-root) for HONOR ROL-W60 (Honor Pad GT, MT8792, `6.1.157-android14-11`, `CVE-2026-98260`).
- [tusharpandey13/ghostlock-somalia](https://github.com/tusharpandey13/ghostlock-somalia) for Redmi A7 Pro 5G (`somalia`, Unisoc T8300, `6.6.118`, GhostLock `CVE-2026-43499`).
- [barmxds6ch/ghostlock-pd2156](https://github.com/barmxds6ch/ghostlock-pd2156) for vivo Y76s (PD2156, MT6833, `4.14.186+`, GhostLock `CVE-2026-43499`).
- [cv-superding/vivo-pad5-temp-root](https://github.com/cv-superding/vivo-pad5-temp-root) for vivo Pad5 (PA2553, `6.1.145-android14-11-maybe-dirty`, `CVE-2026-98260`).
- [xiaobright/ghostlock-hlk-al00](https://github.com/xiaobright/ghostlock-hlk-al00) for HONOR 9X (HLK-AL00, `4.14.116`, GhostLock `CVE-2026-43499`).
- [Romk-a/CVE-2026-43499-ghostlock-vivo-x100-ultra-root](https://github.com/Romk-a/CVE-2026-43499-ghostlock-vivo-x100-ultra-root) for vivo X100 Ultra (PD2366, `6.1.145-android14-11-maybe-dirty`, GhostLock `CVE-2026-43499`).
- [xiaquwan1001/P40pro-ghostlock](https://github.com/xiaquwan1001/P40pro-ghostlock) for Huawei P40 Pro (ELS-AN00, Kirin 990 5G, `5.10.43`, GhostLock `CVE-2026-43499` research port).
- [cheese](https://github.com/zhuowei/cheese), [eureka_panther-adreno-gpu-exploit-1](https://github.com/FreeXR/eureka_panther-adreno-gpu-exploit-1), and [cheese-cake](https://github.com/sarabpal-dev/cheese-cake) for Adreno A7xx (`CVE-2025-21479`) on pre-August 10, 2025 Meta Quest 3 / 3S and Snapdragon 8-class builds.
- Use-After-Rebirth ports: [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot) for the Nothing Phone 2, [kpgc10kai/CVE-2026-143204](https://github.com/kpgc10kai/CVE-2026-143204) for the iQOO Neo12 (`PD2618`) and OnePlus 16 (`PYB110`), and the [UAR template](https://github.com/xplicit-dev/CVE-2026-143204-UAR-Android). The researcher's Galaxy S26 Ultra (`SM-S948N`) result used an exploit that is not published.
- Samsung `CVE-2026-99491`/`98260` ports: [galaxy-s24-root](https://github.com/mrlihx/galaxy-s24-root) for the S24 (`SM-S9210`, `DZK2`), [S24U-99491-RootTimer](https://github.com/mense/S24U-99491-RootTimer) for the S24 Ultra (`SM-S9280`, `DZK2`, source-only), [SamTimerPrime](https://github.com/malachinum/SamTimerPrime) for the A55 (`SM-A556E`), [s9180-RootMyGalaxy-MemTonic](https://github.com/deancyl/s9180-RootMyGalaxy-MemTonic) for the S23 Ultra (`SM-S9180`), and [GhostSam-ZFold6-OneClickRoot](https://github.com/B1gCarr0t/GhostSam-ZFold6-OneClickRoot) for the Z Fold6 (`SM-F956U`).
- Samsung `5.4`/`4.19` DirtyFrag and GhostLock ports: [dirtyfrag-galaxy-s21ultra-root](https://github.com/timschneeb/dirtyfrag-galaxy-s21ultra-root) for the S21 Ultra (`SM-G998B`, `GXDH`), and [ghostlock-z3q](https://github.com/thedavidweng/ghostlock-z3q) for the S20 Ultra (`SM-G988U`, `4.19`).
- Honor ports: [honor-x40-rmo-an00-kernelsu-guide](https://github.com/lilyco-42/honor-x40-rmo-an00-kernelsu-guide) for the X40 (`RMO-AN00`, `5.4.295`), [ghostlock-play3](https://github.com/XSlimeWazReal/ghostlock-play3) for the Play3 (`ASK-AL00x`, `4.14.116`), [HonorTempRoot](https://github.com/LJ6776/HonorTempRoot), and [ExtractKit-99491](https://github.com/Subtle-profound/ExtractKit-99491).
- Xiaomi `CVE-2026-99491` and legacy ports: [XRING-CVE-2026-99491](https://github.com/ChaYeWuu/XRING-CVE-2026-99491) for the XRING O1 family, [prague-CVE-2026-99491](https://github.com/ChaYeWuu/prague-CVE-2026-99491) for the K90 Max and K Pad 2, [K90-CVE-2026-99491](https://github.com/mingzun09/K90-CVE-2026-99491) for the K90 / K90 Ultra, [chopin-dirtyfrag](https://github.com/ShingWong08/chopin-dirtyfrag) for the POCO X3 GT (`4.14.186`), [redmi-k60-510-root](https://github.com/jejhssy/redmi-k60-510-root) for the Redmi K60 (`5.10.236`), [xiaomi-mtk-510-root](https://github.com/jejhssy/xiaomi-mtk-510-root) for MediaTek `5.10` builds, and [ghostlock-pipa](https://github.com/emflekw/ghostlock-pipa) for the Pad 6 (`4.19.157`).
- vivo ports: [LkyRT](https://github.com/whz52skw/LkyRT) for the X300 / X300 Pro `6.12.58` and `6.12.81` builds, [cve-2026-99491-vivo-x100s-temproot](https://github.com/YOUIMARK/cve-2026-99491-vivo-x100s-temproot) for the X100s, [Vivo-T3Ultra-CVE-2026-99491](https://github.com/MaheshSharan/Vivo-T3Ultra-CVE-2026-99491) for the T3 Ultra, [vivo-x80-pro-mt6983-ghostlock-root](https://github.com/ank-ng/vivo-x80-pro-mt6983-ghostlock-root) for the X80 Pro (MT6983), and [CVE-2026-98260-iQOO12](https://github.com/VinSon326/CVE-2026-98260-iQOO12) for the iQOO 12.
- ColorOS and other ports: [GhostLock-for-OnePlus15T](https://github.com/cuteaplane/GhostLock-for-OnePlus15T) for the OnePlus 15T (`PLZ110`), [rmx2063-temp-root](https://github.com/krant0r/rmx2063-temp-root) for the realme 6 Pro, [stepx-neo-temp-root](https://github.com/cv-superding/stepx-neo-temp-root) and [StepX-Neo-CVE-2026-99491](https://github.com/wsztdd-ui/StepX-Neo-CVE-2026-99491) for the StepX Neo (`PZ261A`), [RM12Root](https://github.com/The412Banner/RM12Root) for the REDMAGIC 12 Pro, [Arch-Magic](https://github.com/gauchitodev/Arch-Magic) for the REDMAGIC 10 Pro, [coocaa-p9-root](https://github.com/tianhuoliuhun/coocaa-p9-root) for the Coocaa P9 projector, and [vsmart-juniper-unlock](https://github.com/Ignat-hi/vsmart-juniper-unlock) for the Vsmart Joy 4.
- Wearable and TV ports: [echo-show-15-ghostlock](https://github.com/starman2k01/echo-show-15-ghostlock) for the Echo Show 15 (2nd gen), [ghostlock-dace](https://github.com/SteveZMTstudios/ghostlock-dace) for the TicWatch Pro 5, [WearDirtyFrag](https://github.com/Star-ZER0/WearDirtyFrag) for Xiaomi Watch 5/6 (`armv8l`), and [galaxy-watch-wireless-root](https://github.com/NoszonyLab/galaxy-watch-wireless-root) for the Galaxy Watch 4, whose chain ends by writing a Magisk-patched boot image rather than staying RAM-only.

A multi-device repack can bundle legitimate payloads and still add code. Do not treat one as a trusted upstream, and do not grant root to a loader you cannot identify.

### Root managers

| Manager | What it is | Use it for |
| --- | --- | --- |
| [KernelSU](https://github.com/tiann/KernelSU) | Upstream kernel-based root manager | GKI devices; late-load support |
| [KernelSU-Next](https://github.com/KernelSU-Next/KernelSU-Next) | KernelSU fork | Devices a loader names it for |
| [KowSU](https://github.com/KOWX712/KernelSU) | KernelSU fork | Alternative manager for loaders that support it; the fork's own repository is archived, so use a loader-pinned build |
| [SukiSU Nova](https://github.com/SukiSU-Nova/SukiSU-Nova) | KernelSU fork, formerly SukiSU Ultra | Pixel profiles and other targets that name it or SukiSU Ultra |
| [BakaSU](https://github.com/Baka-SU/BakaSU) | KernelSU fork, formerly ReSukiSU | Pixel profiles and other targets that name it; payload feeds still label the flavour `resukisu` |
| [diabl0w KernelSU](https://github.com/diabl0w/KernelSU) | Samsung-patched KernelSU | Samsung DirtyFrag and several Galaxy ports |
| [Samsung Root Managers](https://github.com/thecaticorn01/Samsung-Root-Managers) | Rebuilt KernelSU-Next, BakaSU, and FinaSU managers | `SM-S948U1` late-load pairings; each release carries the manager APK, `ksud`, and KMI-matched `.ko` |

Use the manager the loader names. On Samsung, use diabl0w's build. A manager alone does not provide temporary root.

Do not use a manager's install, flash, or patch-boot-image actions on a locked phone. Those actions write protected partitions and can hardbrick the device.

### Transport and helpers

| Tool | What it does | Why it matters |
| --- | --- | --- |
| [Shizuku](https://github.com/RikkaApps/Shizuku) | ADB-privileged API bridge, runs as the shell user | Several loaders stage payloads through it. It is not root. |
| [Anchor](https://github.com/byemaxx/ghostlock-anchor) | One-tap launcher for the ghostlock-oneplus chain | Sets up local ADB with its own key. Requires a one-time `adb tcpip 5555` setup |
| [Android Platform Tools](https://developer.android.com/tools/releases/platform-tools) | `adb`, `fastboot` | Build checks, logs, sideloading, uninstall recovery |
| [Termux](https://github.com/termux/termux-app) | Terminal emulator | `uname -r`, `su`, and on-device checks |
| [Obtainium](https://github.com/ImranR98/Obtainium) | APK updates from GitHub releases | Keeps loaders on the project's release channel |
| [InfinityLock](https://github.com/kailashrs/infinitylock-app) / [pd2454-kernelsu-runner](https://github.com/kailashrs/pd2454-kernelsu-runner) | Single-device Shizuku launcher and KernelSU runner | vivo X200 Ultra (`PD2454`); useful as a reference for firmware-keyed payload pairing |
| [MT Manager](https://mt2.cn/download/) | On-device APK and archive editor | Inspect a loader before installing it; do not edit system files on a locked build |

### Limited and non-kernel privilege escalation

<details>
<summary>Click to show <strong>limited / non-kernel privilege escalation tools</strong></summary>

These tools reach a limited privilege level (such as `system_server` UID `1000` or app-UID Zygote injection) rather than kernel root, or require an already permissive SELinux state:

| Tool | Mechanism / CVE | Scope and limitations |
| --- | --- | --- |
| [TLPE](https://github.com/Supersonic/TLPE) | `CVE-2026-49881` (Telecom `InCallController`) | Android 17 `untrusted_app` -> `system_server` (UID `1000`), not kernel root; fixed in Android SPL `2026-09-01` (used as stage 1 in `LSPromise`) |
| [zygote-CVE-2024-31317](https://github.com/rabits/zygote-CVE-2024-31317) | `CVE-2024-31317` (Zygote command injection) | Android 14 and earlier up to SPL `2024-05-01` (fixed in `2024-06-01`); grants UID `1000` or app UID under SELinux, not kernel root |
| [Magica](https://github.com/vvb2060/Magica) | Zygote seccomp disable (archived) | Android 10 to 16 diagnostic/utility flow; requires SELinux permissive or existing privilege, not an exploit by itself |

</details>

### Bootloader unlock bypasses and boot-chain tools

<details>
<summary>Click to show <strong>bootloader unlock and AVB/preloader tools (separate scope and higher risk)</strong></summary>

> [!WARNING]
> Unlike RAM-only temporary root, these tools modify bootloader state, AVB metadata, or protected partitions, often trigger a factory reset, or require BROM/EDL/hardware access. Misuse can permanently brick a device.

| Tool | Target / SoC | What it does |
| --- | --- | --- |
| [QuestStack](https://github.com/starseed12345/QuestStack) | Meta Quest 1 (`49845030443200410`), Quest 2 (`50670960048600150` web) | Chains GhostLock with `CVE-2021-1931` ABL downgrade to unlock the bootloader (factory-resets device) |
| [gbl_root_canoe](https://github.com/SuperTurtleDev/gbl_root_canoe) | GBL / UEFI Android boot chain | Boot-chain / GBL-level unlock and root research |
| [qualcomm_avb_exploit_poc](https://github.com/atlas4381/qualcomm_avb_exploit_poc) / [qualcomm_noavb_exploit_common](https://github.com/kasnria001/qualcomm_noavb_exploit_common) | Qualcomm (`NO_AVB`, archived) | Qualcomm AVB bypass PoC and helper framework for qualifying unverified boot chains |
| [oppo-mtk-fastboot-unlock](https://github.com/Shocked-Cat/oppo-mtk-fastboot-unlock) | MediaTek OPPO / OPlus | Unlocks fastboot on susceptible MediaTek OPPO models |
| [kaeru](https://github.com/R0rt1z2/kaeru) / [fenrir](https://github.com/R0rt1z2/fenrir) | MediaTek (`lk` / preloader) | `kaeru` spoofs unlock state / bypasses boot checks on supported MTK chains; `fenrir` was archived and deprecated in September 2026 |
| [mtkclient](https://github.com/bkerler/mtkclient) | MediaTek BROM / preloader | Low-level BROM/EDL dump, flash, and bootloader unlock utility |

</details>

### Upstream porting resources

<details>
<summary>Click to show <strong>where to ask about porting</strong></summary>

Porting a temporary-root solution to a specific device is out of scope here. Use the relevant upstream project for development and device-specific help. These references explain why a generated profile is only a candidate: the [LSPrivilege porting guide](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/README.md), the [Root My Galaxy payload notes](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads), or the [ghostlock-oneplus README](https://github.com/JoinChang/ghostlock-oneplus).

</details><br>

[Back to contents](#contents)

---

## Modules

Temporary root can run modules that mount files or hook apps after Android starts. It usually cannot run modules that need early boot, boot-script replacement, kernel drivers, or partition writes.

Full uncollapsed compatibility tables, status labels, not-recommended entries, and risk-reduction rules live on [Modules and Apps](docs/modules/index.md):

- [Module list](docs/modules/index.md#module-list): Metamodules, Zygisk providers, Xposed forks, hiding, audio, performance, and system patches.
- [App list](docs/modules/index.md#app-list): Root apps and Xposed modules for ad blocking, HyperOS, One UI, backup, and networking.
- [Not recommended](docs/modules/index.md#not-recommended): Modules and tools with reported bootloop or hardbrick risk on locked bootloaders.
- [Reducing module risk](docs/modules/index.md#reducing-module-risk): One-at-a-time soft-reboot testing and recovery steps.

[Back to contents](#contents)

---

## Firmware and recovery resources

Temporary root does not replace recovery or flash a boot image. Device-specific loaders often need stock kernel and boot artifacts for analysis or offset extraction. Use these resources to obtain firmware for your own device for those purposes or for recovery. Do not use them to distribute proprietary images.

| Resource | What it provides | Notes |
| --- | --- | --- |
| [Bifrost](https://github.com/zacharee/Bifrost) | Cross-platform Samsung firmware downloader by model/CSC | Community download tool, not a flashing tool; availability depends on Samsung's servers. |
| [Odin (unofficial mirror)](https://odindownload.com/) | Samsung flash tool | Verify the download's provenance; restore only signed stock firmware for the exact model/region if download mode works |
| [Google Pixel factory images](https://developers.google.com/android/images) | Official Pixel factory images | Boot.img for Pixel KMI/offset derivation |
| [vivo kernel/target references](https://github.com/zenyxx-xd/RootMyVivo-Payloads) | RootMyVivo payload catalog | Exact kernel builds and payload references per vivo/iQOO model; not a boot-image mirror |
| [NVIDIA Shield firmware](https://developer.nvidia.com/shield-developer-os-images) | Shield Experience images | mdarcy 9.2.4 target image |

> Firmware images are proprietary. Download them only from the vendor or the project that distributes them, and only for devices you own. This site does not host or mirror any firmware, boot image, or APK.

## Research resources

<details><summary>Click to show <strong>research references</strong></summary>

Primary sources for temporary-root research. These document the exploits, offsets, and porting workflows. They are not root tools.

| Resource | What it covers |
| --- | --- |
| [NebuSec IonStack (CyberMeowfia)](https://github.com/NebuSec/CyberMeowfia) | Original IonStack PoC for CVE-2026-43499 (GhostLock) |
| [LSPrivilege porting guide](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/README.md) | Kernel profile porting, `uname -r` matching, MediaTek `kernel_phys_load`/`kernel_phys_offset` |
| [Root My Galaxy payload notes](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads) | Samsung per-build offsets and payload structure |
| [ghostlock-oneplus offset extraction](https://github.com/JoinChang/ghostlock-oneplus) | `extract_target.py`, `extract_btf.py`, stack-layout feasibility |
| [DirtyFrag / DFRoot](https://github.com/diabl0w/DFRoot) | DirtyFrag (CVE-2026-43284) technique and page-cache write capability |
| [Samsung 5.4 DirtyFrag research map](https://github.com/Jean7z/temporary-root-samsung-5.4-research) | Labelled verified public facts, observed device evidence, and open hypotheses for one locked SM-G998U 5.4-qgki build; separates the upstream `MSG_SPLICE_PAGES` limit from a hardened fork observation |
| [ExtractKit](https://github.com/Subtle-profound/ExtractKit) | Honor/MagicOS calibration: kallsyms and struct offsets from the device's own boot image, `g<hash>`-strict profile matching, and optional `CVE-2026-98937` KASLR leak for calibration only |
| [matisse-public](https://github.com/ihamn/matisse-public) | Full source and failure log for a MediaTek MT6983 `5.10.209` late-load, including panic excerpts |
| [redmi-pad-se-87-root](https://github.com/nestchao/redmi-pad-se-87-root) | 13 ruled-out CVE routes with disassembly evidence, and why public exploits fail on 512 KB-aligned KASLR |
| [findn2-ksu-chain](https://github.com/pubglite55/findn2-ksu-chain) | Building and loading a self-compiled KernelSU module on a locked OPPO, with SELinux left Enforcing |
| [DirtyFalg-vr](https://github.com/DONGDERS/DirtyFalg-vr) | vivo `vr.ko` tracepoint disarming and `libvrext.so` boot/OTA offset extraction for DirtyFrag |
| [V4bel InfinityCore](https://github.com/V4bel/InfinityCore) | Disclosure of `CVE-2026-98260` (POSIX CPU timers UAF) and related Linux kernel LPEs |
| [V4bel UAR](https://github.com/V4bel/UAR) / [CVE-2026-143204 port](https://github.com/kpgc10kai/CVE-2026-143204) | Use-After-Rebirth TCP socket role transitions: public Ubuntu PoC, upstream fix `8cc3aef0cb19`, and the Android/arm64 port with per-build evidence |
| [DirtyWrap CVE record](https://www.cve.org/CVERecord?id=CVE-2026-145930) | `CVE-2026-145930` kTLS copy-cursor page-cache write: affected range from 4.20, fix `80a141905909`, and the `tls` module mitigation; the [WrapGate README](https://github.com/canc3s/WrapGate/blob/main/README_EN.md) lists the preflight gates |
| [vivo/iQOO 6.6.127 CVE-2026-98260 notes](https://github.com/janewas/cve-2026-98260-vivo-gki-research) | Porting analysis for iQOO Z10 Turbo Pro (`PD2453`, `6.6.127`) without exploit binaries |
| [Xiaomi nezha CVE-2026-98260 port](https://github.com/quyicheng03-boop/CVE-2026-98260-nezha-android) | Target-specific `CVE-2026-98260` porting notes for Xiaomi `nezha` (`OS4.0.4.0`) |
| [rootWithoutUnlockBootloaderList](https://github.com/lokey0905/rootWithoutUnlockBootloaderList/blob/main/README.en.md) | Community taxonomy of locked-bootloader root, GBL/ABL, and unlock bypass tools |
| [CVE records](https://www.cve.org/) | CVE-2026-43284, CVE-2026-43499, CVE-2026-98260, CVE-2026-64560, CVE-2026-143204, CVE-2026-143466, CVE-2026-145930, CVE-2026-99491, CVE-2026-98499, CVE-2026-49881, CVE-2026-98937, CVE-2026-55319, CVE-2025-21479, CVE-2024-31317 |

</details><br>

[Back to contents](#contents)

---

## Quick start

1. **Record the exact target.** Save the model, firmware build, Android version, security patch, and full kernel release where you can read them after a reboot.

   ```bash
   adb shell getprop ro.product.model
   adb shell getprop ro.product.device
   adb shell getprop ro.build.display.id
   adb shell getprop ro.build.version.release
   adb shell uname -r
   ```

   Without a computer, the About phone page in Settings gives the model and build. `uname -r` in Termux gives the kernel.

2. **Match the exact build upstream.** Use [Supported devices](#supported-devices) for a confirmed starting point, then open the loader's own live table. If the project does not list your exact model, build, and kernel, stop. Do not try the closest one.

3. **Back up and plan recovery.** Copy data you cannot lose, and know how to reach safe mode, download mode, or a service center for that model before you run anything.

4. **Install the manager the loader names.** Open it once to register its services. Do not use its install, flash, or patch-boot-image actions. On Samsung with DirtyFrag, use diabl0w's KernelSU build.

5. **Run the loader.** Install it from the upstream release page. Grant the permissions or transport it asks for. Confirm it detected the expected model and kernel, then start the run and keep it in the foreground. Do not start a second run while the first is still working.

6. **Verify, then test modules one at a time.**

   ```bash
   adb shell su -c id
   ```

   Expected output starts with `uid=0(root)`. The SELinux context can differ. If `su` is missing, the exploit may have completed while the late-load failed. See [Troubleshooting](#troubleshooting-and-faq). Install one module, soft reboot, and test. A soft reboot keeps root. A full reboot clears it. Use the manager's soft-reboot action rather than `adb reboot`.

Nothing in this workflow flashes, patches, or installs a boot image. If a guide asks you to, it is a permanent-root procedure.

[Back to contents](#contents)

---

## Troubleshooting and FAQ

### Troubleshooting

<details>
<summary>Click to show <strong>GhostLock panics or reboots instead of finishing</strong></summary>

<br>

A GhostLock panic is a failed attempt at a race, not by itself a brick. Wait for the phone to reboot, then retry if the build is supported. Stop if it panics at the same stage every time, if it bootloops with modules disabled, or if it becomes unusually hot.

A DirtyFrag panic more often points to a wrong KMI, a profile mismatch, or vendor hardening rather than timing.

</details><br>

<details>
<summary>Click to show <strong>Samsung shows "reboot device - d2" or will not enter download mode</strong></summary>

<br>

There are two causes. The download-mode gate on One UI 8.5 and later refuses download mode while a lock-screen credential is set. Android still boots. Remove the screen lock, power off, hold Volume Up and Volume Down together, then connect USB.

A modified protected image is different. The bootloader rejects it and Android does not boot. Key combinations will not help. If the phone does not appear over USB, contact Samsung or a repair service. If download mode opens, flash signed stock firmware for the exact model and region with Odin. Do not mix firmware from another model, and do not use a "D2 bypass" APK.

</details><br>

<details>
<summary>Click to show <strong>ADB does not list the device or says unauthorized</strong></summary>

<br>

Check the cable, port, and USB debugging setting, then run `adb devices` again. For `unauthorized`, unlock the phone and accept the RSA prompt. For `no devices`, try another cable and port and check `lsusb`. Pair wireless debugging before it appears.

</details><br>

<details>
<summary>Click to show <strong>The loader reports "not vulnerable" or "patching failed"</strong></summary>

<br>

The kernel is patched, the vendor backported a fix, or the build has an accidental mitigation. There is no app-side fix, and downgrading firmware on a locked phone can wipe data or brick it. Check the upstream issue tracker and stop.

</details><br>

### FAQ

<details>
<summary>Click to show <strong>Does temporary root survive a full reboot?</strong></summary>

<br>

No. A full reboot loads the stock kernel, unloads the module, and removes the `su` daemon and module mounts. Files under `/data/adb` can remain but are inactive. If the build is still supported, run the loader again.

</details><br>

<details>
<summary>Click to show <strong>Does a soft reboot keep root?</strong></summary>

<br>

Usually. A soft reboot restarts Android's userspace and `system_server`, not the Linux kernel, so the late-loaded module stays and module mounts reactivate. That is why module installs often ask for one. `adb reboot` is a full reboot.

</details><br>

<details>
<summary>Click to show <strong>Does the method unlock the bootloader or wipe data?</strong></summary>

<br>

No. It does not unlock the bootloader, and there is no unlock-induced wipe. A failed run, a module bootloop, or a recovery attempt can still cost data, so back up first.

</details><br>

<details>
<summary>Click to show <strong>How do I know whether my device is supported?</strong></summary>

<br>

Record the model code, build display ID, and full `uname -r`, find the device in [Supported devices](#supported-devices), then confirm the target in the loader's live table. If the exact build is missing from both, stop.

</details><br>

<details>
<summary>Click to show <strong>Why does the exact kernel build matter?</strong></summary>

<br>

Offsets come from a specific kernel build. Compiler settings and vendor hardening change the layout. A 4K-page profile does not cover a 16 KB page build. A vendor can backport the fix without changing the version string. An OTA can move the build or close the bug, so recheck before updating.

</details><br>

<details>
<summary>Click to show <strong>Do I need a computer or Shizuku?</strong></summary>

<br>

Not always. DirtyFrag, Root My Galaxy, LSPrivilege, RootMyVivo, and Root My Device can run on the phone itself. Root My Pixel needs Shizuku, which can be started over wireless debugging without a PC. Some profiles need a one-time ADB setup, and command-line ports are easier from a computer. Shizuku is an ADB bridge, not root.

</details><br>

<details>
<summary>Click to show <strong>Which root manager should I install?</strong></summary>

<br>

The one the loader documents. Samsung DirtyFrag requires diabl0w's KernelSU build. Root My Pixel expects the BakaSU manager named in its README. Root My Galaxy Next follows the flavour of the payload it resolves, and Root My Galaxy Ultra follows the backend chosen in its settings. A manager alone does not give temporary root. If a manager asks for a kernel update while the app is current, match its UAPI to the loaded driver instead of reinstalling root.

</details><br>

<details>
<summary>Click to show <strong>Which modules can work?</strong></summary>

<br>

Modules that mount files or hook apps at runtime can work. Modules that need to start at early boot, replace boot scripts, load a kernel driver, or write a partition generally cannot. See [Modules](#modules), install one at a time, and keep the loader's module-disable switch reachable.

</details><br>

<details>
<summary>Click to show <strong>Root is missing after a run that looked successful</strong></summary>

<br>

The exploit likely completed and the late-load failed. Check that you installed the manager the loader names, selected it in the loader, and matched the kernel. Disable auto reboot if it is on, then run again and read the log. If the log shows a patched kernel or a profile mismatch, stop.

</details><br>

<details>
<summary>Click to show <strong>The manager says update required but it is the newest release</strong></summary>

<br>

That banner is a UAPI match check between the manager and the late-loaded driver, not a notice that a newer app exists. The driver is the module the loader staged for this boot, so it cannot change without a fresh root run, and a newer manager release can require a newer driver than the loader ships. Install a manager build whose UAPI matches the staged driver. Many loaders pin one, and KernelSU-Next publishes development builds through its [Build Manager CI](https://github.com/KernelSU-Next/KernelSU-Next/actions/workflows/build-manager-ci.yml). Then open the manager and confirm the backend works before testing `su`. Re-rooting does not clear the banner, a `manager-spoofed` artifact uses a different package ID, and CI artifacts expire, so prefer the loader's link or the project's own repository.

</details><br>

<details>
<summary>Click to show <strong>What do I do after a module bootloop?</strong></summary>

<br>

A full reboot clears root and the kernel module. Open the loader, set modules to disabled, run it again, and remove the module. DirtyFrag's module switch works without root.

If Android does not start, try safe mode. Hold Volume Down during boot. Android may also offer it after repeated crashes. Safe mode may not disable a late-loaded kernel module, so the loader switch remains the reliable path. On a user build, `adb uninstall <loader-package>` removes the loader without root. If the phone does not appear over USB and neither recovery nor download mode opens, stop and seek service support.

</details><br>

<details>
<summary>Click to show <strong>Will banking apps or Play Integrity work?</strong></summary>

<br>

Maybe, but nothing here guarantees it. A locked bootloader helps some checks, while root, manager packages, module files, and SELinux state are all detectable. Strong integrity verdicts usually fail. Test the app before you depend on it.

</details><br>

<details>
<summary>Click to show <strong>How do I report a new device or module result?</strong></summary>

<br>

Open an issue or pull request with the exact model, build, full `uname -r`, Android version, loader and manager versions, module version, result, and the relevant log tail. Use the templates linked from [Contributing](#contributing-and-disclaimer). Attach the log tail and exact build so someone else can repeat the run.

</details><br>

[Back to contents](#contents)

---

## Contributing and disclaimer

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Use the concise [device-report, module-report, or correction issue form](https://github.com/fynks/awesome-temporary-root/issues/new/choose).

- Maintainer Verified is reserved for results supplied or directly confirmed by this repository's maintainer, with a linked report.
- User Reported identifies community evidence that the maintainer has not independently verified. Accepting a report does not promote it to maintainer verification.
- Tested, Experimental, and the module outcome labels describe results, not who verified them. Keep missing information explicit and do not infer broader device support.

This index collects knowledge and links to public projects. Requests to develop or port a root solution for a particular device belong in the relevant upstream project, not here. Report loader bugs upstream. Report stale or incorrect index entries here.

Contributions must cite primary sources, preserve uncertainty, and exclude credentials, personal data, proprietary firmware, and APK reuploads. Edit `README.md`, `docs/modules/index.md`, or the brand pages under `docs/devices/`, then run `bun run sync:readme`. The script generates `docs/guide.md`.

### License and disclaimer

Content is MIT licensed. Contributions are accepted under the same terms. Linked tools carry their own licenses and documentation.

This is a community-maintained index. It does not develop, audit, or guarantee the linked projects, and it is not affiliated with Google, Samsung, KernelSU, NebuSec, or any loader maintainer. Use these tools only on devices you own or have explicit permission to modify.

---

## As seen on YouTube

[![HowToMen: Top 15 Best Android Apps - December 2026](https://img.shields.io/badge/YouTube-HowToMen-FF0000?style=flat-square&logo=youtube&logoColor=white)](https://youtu.be/fGkEOOmwYto?t=859)

[HowToMen](https://www.youtube.com/@howtomen) featured Awesome Temporary Root in [Top 15 Best Android Apps - December 2026](https://youtu.be/fGkEOOmwYto?t=859). The segment starts at 14:19.

---

## Sources

<details>
<summary>Click to show <strong>primary sources</strong></summary>

- CVE records: [CVE-2026-98260](https://www.cve.org/CVERecord?id=CVE-2026-98260), [CVE-2026-43503](https://www.cve.org/CVERecord?id=CVE-2026-43503), [CVE-2026-43284](https://www.cve.org/CVERecord?id=CVE-2026-43284) ([NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-43284)), [CVE-2026-43499](https://www.cve.org/CVERecord?id=CVE-2026-43499) ([NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-43499)). KernelSU: [module guide](https://kernelsu.org/guide/module.html), [bootloop rescue](https://kernelsu.org/guide/rescue-from-bootloop.html).
- Device and profile sources: [Root My Galaxy payloads](https://github.com/BuSung-dev/Root-My-Galaxy-Payloads), [LSPrivilege supported devices](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md), [RootMyVivo catalog](https://github.com/zenyxx-xd/RootMyVivo-Payloads/blob/main/catalog/devices.json), [Root My Device payloads](https://github.com/WitAqua-tools/Root-My-Device-Payloads), [Root My Device project](https://github.com/tqmane/Root-My-Device).
- Loader documentation:
  - **Samsung Galaxy:** [GhostSam](https://github.com/snothin/GhostSam), [GhostLock-Galaxy](https://github.com/wxxsfxyzm/GhostLock-Galaxy), [ghostlock-a17](https://github.com/mobilehackinglab/ghostlock-a17), [ghostlock-s26](https://github.com/snothin/ghostlock-s26), [Root My Galaxy Next](https://github.com/rushiranpise/Root-My-Galaxy-Next), [Root My Galaxy Ultra](https://github.com/xorpix/Root-My-Galaxy-Ultra), [Root My Galaxy Extended](https://github.com/igorcv88/Root-My-Galaxy-Extended), [SamTimer](https://github.com/yoro1836/SamTimer), [GhostKey](https://github.com/Feiman55/CVE-2026-98260-GhostKey), [1Root-S26](https://github.com/jonrazta89/1Root-S26), [IonStack-S22U](https://github.com/sarabpal-dev/IonStack-S22U)
  - **Google Pixel:** [LSPromise](https://github.com/LSPosed/LSPromise)
  - **OPPO, OnePlus and Realme:** [ghostlock-oneplus](https://github.com/JoinChang/ghostlock-oneplus), [OnePlus 16 PYB110 kit](https://github.com/AzirX1337/CVE-2026-98260-OnePlus16-PYB110-Jailbreak), [uhidroot](https://github.com/aapplle/uhidroot), [Oplus Multi Root](https://github.com/touchscale/Oplus-Multi-Root)
  - **vivo and iQOO:** [GhostLock-X200](https://github.com/xiaohj233/ghostlock-x200-root), [cve-2025-21479_iqooneo8](https://github.com/Qingizi7/cve-2025-21479_iqooneo8), [DirtyFalg-vr](https://github.com/DONGDERS/DirtyFalg-vr), [yuehong-privilege-assistant](https://github.com/qq2070006042-create/yuehong-privilege-assistant), [ic-timer-lpe](https://github.com/kzktor/ic-timer-lpe)
  - **Xiaomi, Redmi and POCO:** [redmik70pro](https://github.com/Berge520/redmik70pro), [CVE-2026-43499-popsicle](https://github.com/x-spy/CVE-2026-43499-popsicle), [KSU Root K90 Max](https://github.com/wanwuzhishi/ksu-root)
  - **Honor and Huawei:** [ANB Root](https://github.com/Chuniex-0631/honor-anb-an00-root), [HONOR Win2 BRM-AN00 port](https://github.com/sganggs/CVE-2026-98260-BRM-AN00), [GTPro-TempRoot](https://github.com/xiaoyuyu6420/GTPro-TempRoot)
  - **Other brands:** [R0rt1z2/GhostLock branches](https://github.com/R0rt1z2/GhostLock/branches), [GhostLock NVIDIA Shield](https://github.com/cyberbalsa/GhostLock-NVIDIA-Shield-9.2.4), [meizu20pro-temp-root](https://github.com/h5hg6vy8nt-hue/meizu20pro-temp-root), [ROOTBEER-Lantern](https://github.com/mlsplays/ROOTBEER-Lantern)
  - **Multi-brand tools:** [Shark-en](https://github.com/kpgc10kai/Shark-en), [Shark Releases](https://github.com/Yunnijian/Shark-Releases), [LSPrivilege](https://github.com/LSPosed/LSPrivilege), [CVE-2026-143204 port](https://github.com/kpgc10kai/CVE-2026-143204), [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot), [WrapGate](https://github.com/canc3s/WrapGate), [DFReroot](https://github.com/polygraphene/DFReroot), [CVE-2026-43499-root-KernelSU](https://github.com/woshimaniubi8/CVE-2026-43499-root-KernelSU), [Yunnijian/CVE-2026-99491](https://github.com/Yunnijian/CVE-2026-99491)
- Newer loader and port sources:
  - **Samsung Galaxy:** [GalaxyCrash](https://github.com/RemiPelloux/GalaxyCrash), [SamsungRootKit](https://github.com/shangu2003/SamsungRootKit), [Samsung Root Managers](https://github.com/thecaticorn01/Samsung-Root-Managers), [root-my-s23](https://github.com/zxsos/root-my-s23), [Time-My-Galaxy](https://github.com/MocLG/Time-My-Galaxy), [galaxyxr-root](https://github.com/booinspace/galaxyxr-root), [KsuLateLoad](https://github.com/NanoTurtle1145/KsuLateLoad), [ghostlock-sm-g990b](https://github.com/k-o-n-t-o-r/ghostlock-sm-g990b), [sm-s936b-cve-2026-98260](https://github.com/k-o-n-t-o-r/sm-s936b-cve-2026-98260), [zjns/CVE-2026-98260](https://github.com/zjns/CVE-2026-98260), [S24U-99491-RootTimer](https://github.com/mense/S24U-99491-RootTimer), [galaxy-s24-root](https://github.com/mrlihx/galaxy-s24-root), [s9180-RootMyGalaxy-MemTonic](https://github.com/deancyl/s9180-RootMyGalaxy-MemTonic), [SamTimerPrime](https://github.com/malachinum/SamTimerPrime), [GhostSam-ZFold6-OneClickRoot](https://github.com/B1gCarr0t/GhostSam-ZFold6-OneClickRoot), [dirtyfrag-galaxy-s21ultra-root](https://github.com/timschneeb/dirtyfrag-galaxy-s21ultra-root), [ghostlock-z3q](https://github.com/thedavidweng/ghostlock-z3q)
  - **OPPO, OnePlus and Realme:** [oppo-jailbreak](https://github.com/tw0m8/oppo-jailbreak), [findn2-ksu-chain](https://github.com/pubglite55/findn2-ksu-chain), [CVE-2026-98260-OPD2405](https://github.com/Yunxi422/CVE-2026-98260-OPD2405), [cve-2026-64560-rmx6699](https://github.com/totsiaw/cve-2026-64560-rmx6699), [ghostlock54-OPPO-Reno7-5G](https://github.com/qunbot/ghostlock54-OPPO-Reno7-5G), [ghostlock-pd2156](https://github.com/barmxds6ch/ghostlock-pd2156), [GhostLock-for-OnePlus15T](https://github.com/cuteaplane/GhostLock-for-OnePlus15T), [rmx2063-temp-root](https://github.com/krant0r/rmx2063-temp-root), [RM12Root](https://github.com/The412Banner/RM12Root)
  - **vivo and iQOO:** [cve-2026-98260-vivo-x200-ultra-temproot](https://github.com/aoxzh/cve-2026-98260-vivo-temproot), [infinitylock-app](https://github.com/kailashrs/infinitylock-app), [iqoo-neo9-ghostlock-pc](https://github.com/AuroraMythweaver/iqoo-neo9-ghostlock-pc), [iqoo-z6-temp-root](https://github.com/bxffhss/iqoo-z6-temp-root), [cve-2025-21479_iqooneo7speed](https://github.com/longg66/cve-2025-21479_iqooneo7speed), [pd2301-dirtyfrag-root](https://github.com/nemoiwkryang/pd2301-dirtyfrag-root), [RootMyZ9Turbo](https://github.com/Yukaneko520/RootMyZ9Turbo), [vivo-pad5-temp-root](https://github.com/cv-superding/vivo-pad5-temp-root), [ghostlock-vivo-x100-ultra-root](https://github.com/Romk-a/CVE-2026-43499-ghostlock-vivo-x100-ultra-root), [LkyRT](https://github.com/whz52skw/LkyRT), [cve-2026-99491-vivo-x100s-temproot](https://github.com/YOUIMARK/cve-2026-99491-vivo-x100s-temproot), [Vivo-T3Ultra-CVE-2026-99491](https://github.com/MaheshSharan/Vivo-T3Ultra-CVE-2026-99491), [vivo-x80-pro-mt6983-ghostlock-root](https://github.com/ank-ng/vivo-x80-pro-mt6983-ghostlock-root), [CVE-2026-98260-iQOO12](https://github.com/VinSon326/CVE-2026-98260-iQOO12), [stepx-neo-temp-root](https://github.com/cv-superding/stepx-neo-temp-root)
  - **Xiaomi, Redmi and POCO:** [CVE-2026-98260-Xiaomi-17-Pro-Max](https://github.com/starriv/CVE-2026-98260-Xiaomi-17-Pro-Max), [xring-CVE-2026-98260-OS4.0](https://github.com/ChaYeWuu/xring-CVE-2026-98260-OS4.0), [K80Pro-miro-CVE-2026-98260](https://github.com/RMDycz/K80Pro-miro-CVE-2026-98260), [fuxi-temp-root](https://github.com/realskyrin/fuxi-temp-root), [matisse-public](https://github.com/ihamn/matisse-public), [redmi-k50-temp-root](https://github.com/noctide/redmi-k50-temp-root), [redmi-pad-se-87-root](https://github.com/nestchao/redmi-pad-se-87-root), [REDMI_Root](https://github.com/d16ug-a1l/REDMI_Root), [lapis-mt6878-root](https://github.com/idk12345-desigh/lapis-mt6878-root), [lapisroot](https://github.com/nekounknown/lapisroot), [diting-temp-root](https://github.com/KrisTHL181/diting-temp-root), [prague-CVE-2026-98260-OS4.0](https://github.com/ChaYeWuu/prague-CVE-2026-98260-OS4.0), [k90-temp-root](https://github.com/kirito787-neet/k90-temp-root), [XRING-CVE-2026-99491](https://github.com/ChaYeWuu/XRING-CVE-2026-99491), [prague-CVE-2026-99491](https://github.com/ChaYeWuu/prague-CVE-2026-99491), [K90-CVE-2026-99491](https://github.com/mingzun09/K90-CVE-2026-99491), [redmi-k60-510-root](https://github.com/jejhssy/redmi-k60-510-root), [xiaomi-mtk-510-root](https://github.com/jejhssy/xiaomi-mtk-510-root), [ghostlock-pipa](https://github.com/emflekw/ghostlock-pipa)
  - **Honor and Huawei:** [GhostLock-HonorFne](https://github.com/MSEDGE-CORE/GhostLock-HonorFne), [GhostLock-Honor90-REA-AN00](https://github.com/anVzdGFtb25/GhostLock-Honor90-REA-AN00), [honor90-ghostlock](https://github.com/cyrrp/honor90-ghostlock), [magic5-one-click-root](https://github.com/Sakuramoe233/magic5-one-click-root), [honor-ldy-an00-ghostlock](https://github.com/iodn/honor-ldy-an00-ghostlock), [CVE-2026-98260 MagicPad3](https://github.com/woshigenm/CVE-2026-98260), [honor-pad9-ghostlock](https://github.com/vexpaer/honor-pad9-ghostlock), [HOneClick](https://github.com/superboyyy/HOneClick), [WysseTemp](https://github.com/chipupelasmolokom9-ops/honor-temp-root), [GhostLock-P50Pro-JAD-AL00](https://github.com/anVzdGFtb25/GhostLock-P50Pro-JAD-AL00), [GhostLock-MatePad11](https://github.com/natsuu233/GhostLock-MatePad11), [ghostlock-hlk-al00](https://github.com/xiaobright/ghostlock-hlk-al00), [P40pro-ghostlock](https://github.com/xiaquwan1001/P40pro-ghostlock), [HonorTempRoot](https://github.com/LJ6776/HonorTempRoot), [honor-x40-rmo-an00-kernelsu-guide](https://github.com/lilyco-42/honor-x40-rmo-an00-kernelsu-guide), [ghostlock-play3](https://github.com/XSlimeWazReal/ghostlock-play3), [Arch-Magic](https://github.com/gauchitodev/Arch-Magic)
  - **Other brands:** [Shark-Moto](https://github.com/CYB3R0ID694/Shark-Moto), [CVE-2026-98260-Asteroids](https://github.com/arkylin/CVE-2026-98260-Asteroids), [MT6989-ghostlock](https://github.com/MaheshSharan/MT6989-ghostlock), [cve-2026-98260-tb710fu](https://github.com/aoxzh/cve-2026-98260-tb710fu), [tb320fc-temp-root](https://github.com/armyja/tb320fc-temp-root), [xperia1vi-root](https://github.com/RetributionByRevenue/xperia1vi-root), [zenfone9-root](https://github.com/RamenFast/zenfone9-root), [make-it-root](https://github.com/DarkDevil-937/make-it-root), [ghostlock-firetv-tank](https://github.com/Anezium/ghostlock-firetv-tank), [humane-aipin-ghostlock](https://github.com/TheAndersMadsen/humane-aipin-ghostlock), [CVE-2026-98260-Motorola](https://github.com/BKV0369/CVE-2026-98260-Motorola), [PicoBox](https://github.com/Dounx/pico-box), [Meizu-Note16Pro-TempRoot](https://github.com/AlingQ/Meizu-Note16Pro-TempRoot), [Lenovo-TB365FC-GhostLock](https://github.com/wonjj6768/Lenovo-TB365FC-GhostLock-CVE-2026-43499), [ghostlock-kit-v2](https://github.com/zhubaohe123/ghostlock-kit-v2), [ROL-W60-temp-root](https://github.com/askyh-aa/ROL-W60-temp-root), [ghostlock-somalia](https://github.com/tusharpandey13/ghostlock-somalia), [echo-show-15-ghostlock](https://github.com/starman2k01/echo-show-15-ghostlock), [ghostlock-dace](https://github.com/SteveZMTstudios/ghostlock-dace), [WearDirtyFrag](https://github.com/Star-ZER0/WearDirtyFrag), [chopin-dirtyfrag](https://github.com/ShingWong08/chopin-dirtyfrag)
  - **Multi-brand tools:** [ExtractKit](https://github.com/Subtle-profound/ExtractKit), [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot), [CVE-2026-143204](https://github.com/kpgc10kai/CVE-2026-143204), [CVE-2026-143204-UAR-Android](https://github.com/xplicit-dev/CVE-2026-143204-UAR-Android), [WrapGate](https://github.com/canc3s/WrapGate), [TimerRoot-Next](https://github.com/laobinggunzhao-lab/TimerRoot-Next), [MuraByte](https://github.com/murordev/MuraByte), [Root My Android](https://github.com/lyu323/android-multikernel-one-tap-root), [ExtractKit-99491](https://github.com/Subtle-profound/ExtractKit-99491), [Help Root](https://github.com/80290457/helproot)
- Research, managers, and boot-chain references: [SukiSU Nova](https://github.com/SukiSU-Nova/SukiSU-Nova), [V4bel InfinityCore](https://github.com/V4bel/InfinityCore), [TLPE](https://github.com/Supersonic/TLPE), [cheese](https://github.com/zhuowei/cheese), [QuestStack](https://github.com/starseed12345/QuestStack), [gbl_root_canoe](https://github.com/SuperTurtleDev/gbl_root_canoe).
- Manager version matching: [KernelSU-Next UAPI check](https://github.com/KernelSU-Next/KernelSU-Next/commit/e1f4fec), [Build Manager CI](https://github.com/KernelSU-Next/KernelSU-Next/actions/workflows/build-manager-ci.yml), [Root My Galaxy Ultra manager table](https://github.com/xorpix/Root-My-Galaxy-Ultra#backends-and-manager-apps).
- Module/app compatibility: community lists from r/androidroot and r/HyperOS, and the [XDA testing thread](https://xdaforums.com/t/list-of-modules-working-on-temporal-root.4796105/).
- Maintainer reports: [Redmi Note 13 4G (sapphire), DirtyFrag](https://github.com/fynks/awesome-temporary-root/issues/9#issuecomment-6871968996), [NeoZygisk confirmation](https://github.com/fynks/awesome-temporary-root/pull/10).
- Update checks:
  - **Samsung Galaxy:** [Root My Galaxy v0.2.65](https://github.com/BuSung-dev/Root-My-Galaxy/releases/tag/v0.2.65), [Root My Galaxy Next ci-1.0-59](https://github.com/rushiranpise/Root-My-Galaxy-Next/releases), [Root My Galaxy Extended v0.3.104](https://github.com/igorcv88/Root-My-Galaxy-Extended/releases/tag/v0.3.104), [RootMyS24 v3.7.2](https://github.com/NanoTurtle1145/root-my-s24/releases/tag/v3.7.2), [Root My Galaxy Ultra 1.5.7](https://github.com/xorpix/Root-My-Galaxy-Ultra/releases/tag/1.5.7), [GalaxyCrash v1.17](https://github.com/RemiPelloux/GalaxyCrash/releases/tag/v1.17), [Time-My-Galaxy v1.7.6](https://github.com/MocLG/Time-My-Galaxy/releases/tag/v1.7.6), [1Root-S26 v3.0](https://github.com/jonrazta89/1Root-S26/releases/tag/v3.0), [SamTimer checked 2026-12-09](https://github.com/yoro1836/SamTimer)
  - **Google Pixel:** [Root My Pixel v1.6](https://github.com/alex193a/Root-My-Pixel/releases/tag/v1.6), [Chillet's Laboratory `timer-p7a` beta](https://github.com/MVN123123123123123/chillets-laboratory/releases/tag/beta), [Chillet's Laboratory December profiles](https://github.com/MVN123123123123123/chillets-laboratory/blob/main/docs/supported-devices.md), [MuraByte v1.0.8](https://github.com/murordev/MuraByte/releases)
  - **OPPO, OnePlus and Realme:** [Shark-en 2.6.10](https://github.com/kpgc10kai/Shark-en/releases/tag/Shark-en_2.6.10), [Shark Releases v2.6.35](https://github.com/Yunnijian/Shark-Releases/releases/tag/v2.6.35), [uhidroot v1.4.2](https://github.com/aapplle/uhidroot/releases/tag/v1.4.2), [Oplus Multi Root 3.02-multi](https://github.com/touchscale/Oplus-Multi-Root/releases/tag/v3.02-multi)
  - **vivo and iQOO:** [DirtyFalg-vr v1.16-vr.2](https://github.com/DONGDERS/DirtyFalg-vr/releases/tag/v1.16-vr.2), [RootMyVivo 1.5.6](https://github.com/zenyxx-xd/RootMyVivo/releases/tag/1.5.6)
  - **Honor and Huawei:** [ANB Root v2.4.1](https://github.com/Chuniex-0631/honor-anb-an00-root/releases/tag/v2.4.1), [ExtractKit v9.770](https://github.com/Subtle-profound/ExtractKit/releases/tag/v9.770)
  - **Multi-brand tools:** [DirtyFrag v1.19](https://github.com/mitschud/DirtyFrag/releases/tag/v1.19), [DFRoot v4.7](https://github.com/diabl0w/DFRoot/releases/tag/v4.7), [UniRoot v5.0.0](https://github.com/kuuky29/UniRoot/releases/tag/v5.0.0), [DFReroot v2.2.0](https://github.com/polygraphene/DFReroot/releases/tag/v2.2.0), [RebirthRoot v1.2.1](https://github.com/xplicit-dev/RebirthRoot/releases/tag/v1.2.1), [LSPrivilege pre-release](https://github.com/LSPosed/LSPrivilege/releases/tag/pre-release), [HMA late-load issue #130](https://github.com/frknkrc44/HMA-OSS/issues/130)
- Background: [awesome-android-root](https://github.com/awesome-android-root/awesome-android-root), [NebuSec IonStack](https://github.com/NebuSec/CyberMeowfia/tree/main/IonStack/CVE-2026-43499), [Samsung 5.4 DirtyFrag research map](https://github.com/Jean7z/temporary-root-samsung-5.4-research).

</details>