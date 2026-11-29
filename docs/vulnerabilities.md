---
title: Vulnerabilities and methods
description: Temporary-root methods, their limitations, and research that does not yet establish device support.
---

# Vulnerabilities and methods

A vulnerability is not a root tool. A proof of concept may only demonstrate a bug; a Linux exploit may not run on Android; and an Android result on one build does not establish support for another. Check [device reports](./devices/index.md) and the original project before acting.

> [!WARNING]
> Kernel exploits can cause crashes, data loss or a device that cannot boot. Back up first and use only hardware you are authorized to modify. Updates may fix a vulnerability; staying on an old build also leaves security risks.

## Root methods with Android implementations

### DirtyFrag · CVE-2026-43284

A Linux kernel flaw can let a compatible loader change cached file data and obtain temporary root. [DFRoot](https://github.com/diabl0w/DFRoot) and [DirtyFrag](https://github.com/mitschud/DirtyFrag) are Android loaders; support depends on the device kernel, permissions and a compatible module. [LSPromise](https://github.com/LSPosed/LSPromise) combines it with a separate Telecom flaw. Not every unpatched kernel is exploitable on Android.

<details>
<summary>Technical details and sources</summary>

The bug is in ESP-in-UDP handling. Linux stable fixes include 5.10.255, 5.15.205, 6.1.171, 6.6.138, 6.12.87 and 6.18.28. OEM backports can change applicability. See the [CVE record](https://www.cve.org/CVERecord?id=CVE-2026-43284), [guide patch table](./guide.md#what-is-temporary-root) and individual device reports.

</details>

### GhostLock · CVE-2026-43499

A kernel locking bug can give temporary root on selected builds. [GhostLock App](https://github.com/YuKongA/ghostlock-app) and device-specific ports use exact kernel profiles; a profile alone is not proof of a successful hardware run. The race can fail or reboot the device.

<details>
<summary>Technical details and sources</summary>

The futex priority-inheritance issue is a use-after-free. See the [original IonStack research](https://github.com/NebuSec/CyberMeowfia/tree/main/IonStack/CVE-2026-43499), [CVE record](https://www.cve.org/CVERecord?id=CVE-2026-43499), and [guide patch table](./guide.md#what-is-temporary-root). Upstream stable versions and OEM backports are not device compatibility lists.

</details>

### POSIX CPU timers · CVE-2026-98260 and CVE-2026-64560

These are distinct Linux timer bugs. [TimerRoot](https://github.com/MVN123123123123123/TimerRoot) and [Shark](https://github.com/kpgc10kai/Shark) use CVE-2026-98260 on specific builds; [NebuSec's CVE-2026-64560 research](https://github.com/NebuSec/CyberMeowfia/tree/main/security-research/Ndays/Android-CVE-2026-64560) includes an Android root-shell proof of concept for an exact Pixel 10 Pro build. Some ports add KernelSU; a root shell alone is not a manager or a late-load solution. Races can fail, freeze or reboot the device.

<details>
<summary>Technical details and sources</summary>

For CVE-2026-64560, the [Linux CVE record](https://nvd.nist.gov/vuln/detail/CVE-2026-64560) identifies introduction in 5.7 and fixes in stable 5.10.262, 5.15.213, 6.1.180, 6.6.147, 6.12.100, 6.18.41 and 7.1.5. The [upstream fix](https://github.com/torvalds/linux/commit/920f893f735e92ba3a1cd9256899a186b161928d) is distinct from the fix for [CVE-2026-98260](https://www.cve.org/CVERecord?id=CVE-2026-98260). Vendors can backport either fix. NebuSec reports Pixel 10 Pro `CP2A.260705.006`, kernel `6.6.118-android15-8-g53e6e091166e-ab15266607-4k`; its proof of concept is not a general Pixel loader. See also the exact-build [realme](./devices/realme.md) and [OnePlus](./devices/oneplus.md) reports.

</details>

### Adreno GPU · CVE-2025-21479

Some Qualcomm Adreno devices have device-specific Android privilege-escalation ports. For example, [zenfone9-root](https://github.com/RamenFast/zenfone9-root) names an exact ASUS build; other Snapdragon devices should not be assumed compatible. GPU and kernel modifications can be risky.

<details>
<summary>Technical details and sources</summary>

Qualcomm disclosed this graphics authorization issue in its [June 2025 bulletin](https://docs.qualcomm.com/product/publicresources/securitybulletin/june-2025-bulletin.html). Firmware fixes and vendor integration vary; see the [CVE record](https://www.cve.org/CVERecord?id=CVE-2025-21479) and [ASUS reports](./devices/asus.md).

</details>

### Telecom · CVE-2026-49881

This Android 17 service flaw grants elevated service privileges, not kernel root by itself. [LSPromise](https://github.com/LSPosed/LSPromise) combines it with DirtyFrag to reach root; its authors report testing the initial Android 17 release on Pixel 10 and say Pixel 6a does not work. The Telecom flaw was fixed in the September 2026 security update; both stages must be applicable.

<details>
<summary>Technical details and sources</summary>

See the [original LSPromise writeup](https://github.com/LSPosed/LSPromise), [CVE record](https://www.cve.org/CVERecord?id=CVE-2026-49881), and [Pixel compatibility notes](./devices/pixel.md#compatibility-notes). OEM backports and kernel restrictions may block the chain even on a nominally affected Android version.

</details>

## Research, not a compatibility claim

### Aftershock

The [Aftershock preprint](https://arxiv.org/abs/2611.31547) studies delayed Android kernel fixes. Its authors report 17 independently verified local privilege-escalation implementations in Cuttlefish and 12 successful trials out of 14 on Pixel 9 and Pixel 10 across nine CVEs. Those research results do not by themselves establish a publicly available temporary-root loader, manager integration, or compatibility with arbitrary firmware. See the [paper's tables](https://arxiv.org/html/2611.31547) for the tested scope and limitations.

### CVE-2026-55319

Google describes a possible privilege escalation involving memory corruption in `thread_free`. The [November 2026 Pixel bulletin](https://source.android.com/docs/security/bulletin/pixel/2026/2026-11-01) identifies the subcomponent as **LK** and states that Pixel security patch levels of `2026-11-05` or later address the bulletin. The [CVE record](https://www.cve.org/CVERecord?id=CVE-2026-55319) does not provide an exact vulnerable device/build list. A public Android proof of concept, root implementation, or hardware-tested temporary-root solution was not established from the sources consulted. Do not infer Linux-kernel or device support from the disclosure.

## Check the evidence

1. Match the model, build, full `uname -r` and page size when specified.
2. Read the loader's live support notes and distinguish hardware results from profiles or emulator tests.
3. Read the [safety and recovery guide](./guide.md#troubleshooting-and-faq). A successful root session can still leave files and settings behind after reboot.
