---
title: Awesome Temporary Root
description: Community-maintained reference of temporary-root hardware reports, kernel loaders, late-load modules, and safety guidance for locked Android bootloaders.
---

<div class="atr-home-header">
  <div class="atr-home-copy">
    <h1>Awesome Temporary Root</h1>
    <p class="atr-home-lead">
      Temporary root gives an app or an ADB shell root access for the current boot only. The bootloader stays locked, no boot image is flashed, and a full reboot clears it.
    </p>
    <div class="atr-home-actions">
      <a class="atr-btn atr-btn-primary" href="/devices/">Browse Supported Devices</a>
      <a class="atr-btn atr-btn-secondary" href="/modules/">Modules and Apps</a>
      <a class="atr-btn atr-btn-secondary" href="/guide">Read Complete Guide</a>
    </div>
  </div>
  <picture class="atr-home-emblem">
    <source media="(prefers-color-scheme: dark)" srcset="/images/ghost-dark.svg" />
    <img src="/images/ghost-light.svg" alt="Awesome Temporary Root ghost emblem with a hash cutout" width="96" height="96" fetchpriority="high" />
  </picture>
</div>

**You can:** get `su` in apps you approve, run root apps and modules for this session, and leave verified boot, the stock kernel, and recovery untouched.

**You can't:** survive a reboot, unlock the bootloader, install a custom ROM or kernel, write a partition, or guarantee banking apps and Play Integrity.

> [!WARNING]
> **Exact build matters.** This runs privilege-escalation code in the kernel. Confirm the model, firmware build, and full `uname -r` against the upstream loader before you run anything, back up data you cannot lose, and use only hardware you own or are authorized to modify. Porting requests belong in the upstream project, not here.

[Read the full "What is temporary root?" explanation](./guide.md#what-is-temporary-root)

## Find your device

Brand pages hold the expanded hardware tables, status definitions, and per-brand notes. Pick your brand:

| Brand / group | Loaders covered |
| --- | --- |
| [Samsung Galaxy](./devices/samsung.md) | Root My Galaxy, Root My Galaxy Next, Root My Galaxy Ultra, Root My Galaxy Extended, RootMyS24, GhostSam, SamTimer, GhostKey, GhostLock-Galaxy, UniRoot, ghostlock-a17, SM-A166W port |
| [Google Pixel](./devices/pixel.md) | Root My Pixel, TimerRoot, LSPromise |
| [OnePlus](./devices/oneplus.md) | ghostlock-oneplus, Anchor, Root My Device (tqmane), Shark, OnePlus 16 PYB110 kit |
| [OPPO](./devices/oppo.md) | ghostlock-oneplus, Root My Device (Witaqua), Shark, CVE-2025-21479-FX5P |
| [Realme](./devices/realme.md) | ghostlock-rmx5085, DirtyFrag, Shark |
| [vivo and iQOO](./devices/vivo.md) | RootMyVivo, DirtyFalg-vr, yuehong-privilege-assistant, GhostLock-X200, DirtyFrag, DFRoot, iQOO Z9 / vivo T3 port, Adreno port |
| [Xiaomi and Redmi](./devices/xiaomi.md) | ghostlock-oneplus, Root My Device (Witaqua), DirtyFrag, GhostLock App, DFRoot, TimerRoot, Shark, CVE-2026-43499-popsicle |
| [ASUS](./devices/asus.md) | zenfone9-ghostlock |
| [Nothing](./devices/nothing.md) | Root My Device (tqmane), GhostLock App |
| [Honor](./devices/honor.md) | ANB Root, CVE-2026-98260-BRM-AN00 |
| [HMD and Nokia](./devices/nokia.md) | DFRoot |
| [Other brands](./devices/other-brands.md) | Huawei, Motorola, Lenovo, Sony, TECNO, Infinix, RedMagic, Sharp, and Boox ports plus GhostLock App kernel profiles |
| [Amazon, NVIDIA, Meta, Meizu, Rokid, and TCL](./devices/other.md) | R0rt1z2/GhostLock, GhostLock NVIDIA Shield, Root My Device (Witaqua), Meizu 20 Pro / 21, Rokid RV101 GhostLock, Fire TV one-tap ports |

See [Supported Devices](./devices/index.md) for status badge definitions and live upstream support catalogs.

## Guide and compatibility pages

The [Complete Guide](./guide.md) is synced from [`README.md`](https://github.com/fynks/awesome-temporary-root/blob/main/README.md) on every build, and [Modules and Apps](./modules/index.md) lists uncollapsed compatibility tables:

- [What is temporary root?](./guide.md#what-is-temporary-root): DirtyFrag, GhostLock, Adreno, and POSIX timer routes, kernel patch floors, and session limits.
- [Tools and managers](./guide.md#tools-and-managers): Exploit loaders, KMI module sets, KernelSU-compatible managers, and Shizuku / ADB helpers.
- [Modules and apps](./modules/index.md): Uncollapsed late-load KernelSU module list, root app list, risk-reduction steps, and modules to avoid on locked bootloaders.
- [Firmware and recovery resources](./guide.md#firmware-and-recovery-resources) and [Research resources](./guide.md#research-resources): Stock image sources and exploit writeups.
- [Quick start](./guide.md#quick-start) and [Troubleshooting and FAQ](./guide.md#troubleshooting-and-faq): Step-by-step verification commands (`uname -r`, `su -c id`) and bootloop recovery.
- [Contributing and disclaimer](./guide.md#contributing-and-disclaimer) and [Sources](./guide.md#sources): Evidence rules for Maintainer Verified vs. User Reported entries.
