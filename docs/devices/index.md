---
title: Supported Devices
description: Overview of temporary-root hardware reports, status definitions, and upstream support tables by brand.
---

# Find a Device

Status shows who reported the result and what happened. A generated profile is not a confirmed target. Check the loader's live table before running. A newer release does not inherit an older result.

Match the full kernel release your phone reports (`uname -r`). Two phones on the same Android release can differ in kernel build, page size, and vendor hardening, so a partial match is not enough. If a kernel or tool version is missing, treat it as unknown.

<DeviceExplorer />

## Status definitions

| Status | Meaning |
| --- | --- |
| <kbd>Maintainer Verified</kbd> | Hardware result directly confirmed by a repository maintainer with a linked report. |
| <kbd>User Reported</kbd> | Community hardware report with linked evidence, not independently verified by a maintainer. |
| <kbd>Tested</kbd> | Hardware run documented by the upstream loader project on this exact target. |
| <kbd>Experimental</kbd> | Partial, shell-only, or unstable result. |
| <kbd>Upstream profile</kbd> | Device kernel profile shipped upstream with no documented hardware run yet. |
| <kbd>Unverified candidate</kbd> | Matching kernel profile exists, but this model is unconfirmed on hardware. |
| <kbd>Not supported</kbd> | Hardware run on this exact build reported no root; the loader refused the target or reported the kernel patched. |

### Evidence level versus outcome

The device finder groups statuses into evidence levels, shown with a text label and symbol as well as color:

| Evidence level | Statuses | What it means |
| --- | --- | --- |
| Hardware-tested | Maintainer Verified, User Reported, Tested | Someone ran the loader on real hardware on this exact build. *Tested* is the upstream author's own run; it is not an independent or maintainer verification. |
| Experimental | Experimental | A run happened but was partial, shell-only or unstable, or the profile is hidden or experimental upstream. |
| Profile only | Upstream profile, Unverified candidate | A kernel profile or matching kernel exists. No hardware run is documented. |
| Not supported | Not supported | A run on this exact build failed, or the loader refused it. Another loader may still behave differently. |

Each row's notes state the technical outcome where the source gives one: full UID 0 root, a root shell, KernelSU late-load, partial, failed, panic or reboot. QEMU or emulator runs, vulnerability-check results, and generated profiles are not hardware results. A kernel panic does not prove the kernel is patched.


## Browse by brand

| Brand / group | Primary loaders |
| --- | --- |
| [Samsung Galaxy](./samsung.md) | Root My Galaxy, Root My Galaxy Next, Root My Galaxy Ultra, Root My Galaxy Extended, RootMyS24, GhostSam, SamTimer, GhostKey, GhostLock-Galaxy, UniRoot, 1Root-S26, IonStack-S22U, ghostlock-a17, SM-A166W port |
| [Google Pixel](./pixel.md) | Root My Pixel, Chillet's Laboratory, LSPromise |
| [OnePlus](./oneplus.md) | ghostlock-oneplus, Anchor, Root My Device (tqmane), Shark, uhidroot, Oplus Multi Root, OnePlus 16 PYB110 kit |
| [OPPO](./oppo.md) | ghostlock-oneplus, Root My Device (Witaqua), Shark, uhidroot, Oplus Multi Root, GhostLock App, CVE-2025-21479-FX5P |
| [Realme](./realme.md) | ghostlock-rmx5085, DirtyFrag, Shark, Chillet's Laboratory |
| [vivo and iQOO](./vivo.md) | RootMyVivo, DirtyFalg-vr, yuehong-privilege-assistant, GhostLock-X200, DirtyFrag, DFRoot, VivoRoot, ic-timer-lpe, iQOO 12 TimerRoot port, Chillet's Laboratory, iQOO Z9 / vivo T3 port, Adreno port |
| [Xiaomi and Redmi](./xiaomi.md) | ghostlock-oneplus, Root My Device (Witaqua), DirtyFrag, GhostLock App, DFRoot, Chillet's Laboratory, Shark, CVE-2026-43499-popsicle, CVE-2026-43499-root-KernelSU, KSU Root (K90 Max) |
| [ASUS](./asus.md) | zenfone9-ghostlock |
| [Nothing](./nothing.md) | Root My Device (tqmane), GhostLock App |
| [Honor](./honor.md) | ANB Root, CVE-2026-98260-BRM-AN00, ExtractKit, GTPro-TempRoot, Chillet's Laboratory |
| [HMD and Nokia](./nokia.md) | DFRoot |
| [Amazon, NVIDIA, Meta, Meizu, PICO, Rokid, and TCL](./other.md) | R0rt1z2/GhostLock, GhostLock NVIDIA Shield, Root My Device (Witaqua), Meizu 20 Pro / 21 / Note 16 Pro, PicoBox, Rokid RV101 GhostLock, Fire TV one-tap ports |
| [Other brands](./other-brands.md) | Huawei, Motorola, Lenovo, Sony, TECNO, Infinix, RedMagic, Sharp, and Boox device ports plus GhostLock App kernel profiles |

## Live upstream tables

Each loader's upstream project keeps its own support table, which changes more often than this index. Check your exact model, build, and `uname -r`, and use the upstream table when it differs. The curated list of loaders and their live feeds is in [Live upstream tables](../guide.md#live-upstream-tables).

Return to the [complete guide](../guide.md#supported-devices).
