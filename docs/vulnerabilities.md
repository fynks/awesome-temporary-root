---
title: Vulnerabilities and methods
description: Temporary-root methods, their limitations, and research that does not yet establish device support, with kernel patch floors and source links.
---

# Vulnerabilities and methods

A vulnerability is not a root tool. A proof of concept may only show a bug; a Linux exploit may not run on Android; and an Android result on one build does not establish support for another. Check [device reports ↗](./devices/index.md) and the original project before acting.

> [!WARNING]
> Kernel exploits can crash a device, cause data loss, or leave it unable to boot. Back up first. Use only hardware you are authorized to modify. An update may close a bug; staying on an old build leaves other security risks.

## Root methods with Android implementations

### DirtyFrag · CVE-2026-43284

**In plain language:** a networking bug lets a compatible loader write to cached file data it should not be able to change, and use that to gain temporary root. [DFRoot ↗](https://github.com/diabl0w/DFRoot) and [DirtyFrag ↗](https://github.com/mitschud/DirtyFrag) are Android loaders; support depends on the device kernel, permissions and a compatible module. [LSPromise ↗](https://github.com/LSPosed/LSPromise) combines it with a separate Telecom flaw. Not every unpatched kernel is exploitable on Android.

**What it permits:** on a matching build, a loader can typically late-load a KernelSU module, giving manager-based root for the current boot. A page-cache write alone is not root. The loader must also stage a usable module for that kernel.

<details>
<summary>Technical details and sources</summary>

The bug is in ESP-in-UDP handling: ESP input can decrypt in place over shared pipe pages instead of making a private copy. Linux stable fixes include 5.10.255, 5.15.205, 6.1.171, 6.6.138, 6.12.87 and 6.18.28 (verified against the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-43284), updated 2026-08-05). OEM backports can change applicability, and a stable floor does not decide whether a given Android firmware is vulnerable. See individual device reports. Risks include failed runs and reboots; a successful session can still leave files behind after reboot.

</details>

### GhostLock · CVE-2026-43499

**In plain language:** a kernel locking bug lets a compatible loader free a lock structure too early and reuse its memory, which can lead to temporary root on selected builds. [LSPrivilege ↗](https://github.com/LSPosed/LSPrivilege) is the app formerly published as GhostLock App. Device-specific ports use exact kernel profiles; a profile alone is not proof of a successful hardware run. The race can fail or reboot the device.

**What it permits:** depending on the port, a root shell or a KernelSU late-load. Check the device row. They are not interchangeable.

<details>
<summary>Technical details and sources</summary>

The futex priority-inheritance issue is a use-after-free in `remove_waiter()`: it operates on `current` instead of `waiter::task` on the proxy-lock rollback path, leaving a dangling pointer. Linux stable fixes include 5.10.261, 5.15.212, 6.1.175, 6.6.140, 6.12.86 and 6.18.27 (verified against the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-43499), updated 2026-08-05). See the [original IonStack research ↗](https://github.com/NebuSec/CyberMeowfia/tree/main/IonStack/CVE-2026-43499). Upstream stable versions and OEM backports are not device compatibility lists. A failed race can panic or reboot; a panic does not prove the kernel is patched.

</details>

### POSIX CPU timers · CVE-2026-98260 and CVE-2026-64560

**In plain language:** two separate bugs in the kernel's per-thread CPU timer handling can free a timer object while it is still queued, letting a compatible loader reuse the freed memory. They are **not** the same bug and do not share patch boundaries, so never merge them. [Chillet's Laboratory ↗](https://github.com/MVN123123123123123/chillets-laboratory) and [Shark-en ↗](https://github.com/kpgc10kai/Shark-en) use CVE-2026-98260 on specific builds; [NebuSec's CVE-2026-64560 research ↗](https://github.com/NebuSec/CyberMeowfia/tree/main/security-research/Ndays/Android-CVE-2026-64560) includes an Android root-shell proof of concept for an exact Pixel 10 Pro build. Some ports add KernelSU; a root shell alone is not a manager or a late-load solution. Races can fail, freeze or reboot the device.

**What they permit:** a root shell at minimum; KernelSU late-load only where the port stages a compatible module. Chillet's Laboratory additionally requires the exact `uname -r`, page size, and (on some builds) `CONFIG_POSIX_CPU_TIMERS_TASK_WORK`. A QEMU check is not a hardware run.

<details>
<summary>Technical details and sources</summary>

For CVE-2026-64560, the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-64560) identifies introduction in 5.7 and fixes in stable 5.10.262, 5.15.213, 6.1.180, 6.6.147, 6.12.100, 6.18.41 and 7.1.5. The [upstream fix ↗](https://github.com/torvalds/linux/commit/920f893f735e92ba3a1cd9256899a186b161928d) is distinct from the fix for CVE-2026-98260, whose stable floors are 5.10.275, 5.15.226, 6.1.191, 6.6.158, 6.12.112 and 6.18.54 (verified against the [CVE-2026-98260 record ↗](https://www.cve.org/CVERecord?id=CVE-2026-98260), updated 2026-11-23). Vendors can backport either fix independently, so a build fixed for one timer bug may still be vulnerable to the other. NebuSec reports Pixel 10 Pro `CP2A.260705.006`, kernel `6.6.118-android15-8-g53e6e091166e-ab15266607-4k`; its proof of concept is not a general Pixel loader. See also the exact-build [realme ↗](./devices/realme.md) and [OnePlus ↗](./devices/oneplus.md) reports.

</details>

### tracefs histogram · CVE-2026-99235 and CVE-2026-97935

**In plain language:** the tracefs histogram subsystem keeps per-field variable state that a compatible loader can free too early and reuse, and a second bug in the histogram trigger path can be chained after it. [ExtractKit ↗](https://github.com/Subtle-profound/ExtractKit) and [HonorTempRoot ↗](https://github.com/LJ6776/HonorTempRoot) run these chains on Honor/MagicOS targets. `CVE-2026-99235` (tracefs hist field-variable UAF) and `CVE-2026-97935` (histogram trigger) are **different bugs**; `CVE-2026-99163` (synthetic stacktrace fields) is used as the read-back gate in the chains but is not the privilege-escalation bug itself. Standalone references: [AwesomeHyper/CVE-2026-99235 ↗](https://github.com/AwesomeHyper/CVE-2026-99235) (clean-room Rust harness, verified on `6.12.58-android16-6-g142ddad31e60-abogki576095858-4k` from the shell) and [fvhfn-ai/CVE-2026-97935 ↗](https://github.com/fvhfn-ai/CVE-2026-97935) (`CVE-2026-97935` plus `CVE-2026-99163` on HONOR PTP-AN10, SELinux left Enforcing). The [橘子提权 port ↗](https://github.com/wmdhs12138/CVE-2026-99235-vivo-5.15.197) adapts `99235` to vivo/OPPO/OnePlus/realme `5.15.197` kernels and ships a QEMU regression environment.

**What it permits:** a root shell, or a KernelSU late-load where the port stages a matching module. These are Honor/MagicOS and selected vivo-family chains, not a general Android method: match the exact `uname -r` and treat a profile alone as a candidate.

<details>
<summary>Technical details and sources</summary>

All three records are published: [CVE-2026-99235 ↗](https://www.cve.org/CVERecord?id=CVE-2026-99235), [CVE-2026-97935 ↗](https://www.cve.org/CVERecord?id=CVE-2026-97935) and [CVE-2026-99163 ↗](https://www.cve.org/CVERecord?id=CVE-2026-99163). A port that uses `99163` as its read-back gate is not thereby a `99163` loader. Offsets and profiles are per-build; a profile from one firmware can write into the wrong object on another, and a failed run can panic or reboot.

</details>

### AF_UNIX garbage collection · CVE-2026-53361

**In plain language:** a bug in the AF_UNIX socket garbage-collection path lets a compatible loader free an object too early and reclaim it with controlled data. It appears in [ExtractKit ↗](https://github.com/Subtle-profound/ExtractKit) and [HonorTempRoot ↗](https://github.com/LJ6776/HonorTempRoot) descriptions on Honor/MagicOS targets. The [AwesomeHyper/CVE-2026-53361 ↗](https://github.com/AwesomeHyper/CVE-2026-53361) clean-room Rust harness is a standalone reference.

**What it permits:** a root shell or a KernelSU late-load where the port stages a matching module, on the exact builds the port documents. It is not a device-compatibility list, and a profile alone is not a hardware result.

<details>
<summary>Technical details and sources</summary>

The [CVE-2026-53361 record ↗](https://www.cve.org/CVERecord?id=CVE-2026-53361) is published. Match the exact `uname -r` and page size, and stop if the loader's vulnerability check fails.

</details>

### Wacom HID · CVE-2026-99491 and CVE-2026-98499

**In plain language:** a stylus driver keeps a pointer to a sibling input device after that device is freed, and the freed slot can be reclaimed with attacker-controlled data. `/dev/uhid` lets the `shell` domain create the keyboard-and-stylus pair and supply every report, so both the free and the reuse are scriptable without root. A second bug, CVE-2026-98499, reads past a ToolSerial array and leaks the KASLR slide. [uhidroot ↗](https://github.com/aapplle/uhidroot), [1Root-S26 ↗](https://github.com/jonrazta89/1Root-S26), [diting-temp-root ↗](https://github.com/KrisTHL181/diting-temp-root) and the [6.18 port ↗](https://github.com/Yunnijian/CVE-2026-99491) build on the pair. These are **different bugs** from the timer and futex chains above; never mix their offsets.

**What it permits:** a root shell, or a KernelSU late-load where the port stages a matching module. Several ports write only the fields they need: Yunnijian leaves `uid`/`euid` at 2000 and grants `CAP_SYS_MODULE` instead, because ColorOS's `oplus_secure_guard_new` reboots a tracked process that turns uid 0 without a setuid call.

A separate Wacom bug, `CVE-2026-99490` (shared-to-pen UAF), is a different bug from the pair above; [VivoRoot v3.10.0 ↗](https://github.com/aoxzh/cve-2026-98260-CVE-2026-99490-vivo-temproot/releases/tag/v3.10.0) covers it on vivo targets. Standalone references are [mlc727/CVE-2026-99490 ↗](https://github.com/mlc727/CVE-2026-99490) (vivo family, adapted from the device's `boot.img`) and [AwesomeHyper/CVE-2026-99490 ↗](https://github.com/AwesomeHyper/CVE-2026-99490) (write-study harness). Never mix its offsets with the `99491`/`98499` chain.

VivoRoot v3.10.0 builds on v3.9.0's boot-image/official-OTA calibration and adds a built-in `CVE-2026-99491` chain for compatible 6.1 kernels, including `6.1.172-android14-11`. The app derives 99490 profiles from 6.6 images and 99491 profiles from 6.1 images using local boot images or official full OTA URLs. Upstream reports offline image and fixture checks, but the new 99491 chain and custom calibrated profiles have only been verified offline and have not yet been tested by the author on real devices; they remain `CUSTOM` candidates requiring an exact running-kernel match.

<details>
<summary>Technical details and sources</summary>

`wacom_wac_shared` caches the sibling `input_dev` of a stylus-and-touch pair in `shared->touch_input`. Removing the sibling frees that `input_dev` without clearing the pointer, so the surviving pad keeps reporting switches into freed memory. On the 6.18 layout the cached pointer sits 8 bytes deeper than on 5.15, and the ToolSerial read lands at `uhid_device + 0x50 + 4*index` (5.15 uses `+0x58`), which is how the leak addresses KASLR. The upstream fix is `ef32877368a7`, with `1178927ffa54` backporting it to 6.12; the 6.18 OnePlus 16 builds in the reference port predate both. Offsets are per-build, so a profile from one firmware will write into the wrong object on another. Treat an unlisted `uname -r` as unsupported. See the [CVE-2026-99491 record ↗](https://www.cve.org/CVERecord?id=CVE-2026-99491), [CVE-2026-98499 record ↗](https://www.cve.org/CVERecord?id=CVE-2026-98499) and the per-device rows.

</details>

### Use-After-Rebirth · CVE-2026-143204

**In plain language:** some unusual TCP socket role changes leave a child socket holding a shallow copy of the parent's out-of-order queue. Tearing the child down frees memory the parent still points at, and a loader can reclaim it with controlled data. [RebirthRoot ↗](https://github.com/xplicit-dev/RebirthRoot), the [kpgc10kai port ↗](https://github.com/kpgc10kai/CVE-2026-143204) and the [UAR template ↗](https://github.com/xplicit-dev/CVE-2026-143204-UAR-Android) turn that into temporary root on exact builds. It is **not** the futex, timer, or Wacom chain, so never reuse their offsets.

**What it permits:** a root shell or a manager handoff. RebirthRoot ends with a SU-manager `libksud.so` late-load; the kpgc10kai port reaches FinaSU late-load from the `shell` domain on the iQOO Neo12 and a `call_usermodehelper` helper from `untrusted_app` on the OnePlus 16.

<details>
<summary>Technical details and sources</summary>

The trigger sequences `listen() + shutdown() + connect()` and `connect() + connect(AF_UNSPEC) + listen()` leave stale request-child state; the public Ubuntu PoC lands a use-after-free in the OOO queue. Upstream commit `8cc3aef0cb19` (2026-09-08) records the socket state at unhash time and rejects both transitions with `-EINVAL`. Fixed stable releases are `6.1.194`, `6.6.164`, `6.12.121`, `6.18.67` and `7.3.8`, so a kernel must also be at or above those floors to be considered patched. The sibling `CVE-2026-143466` removes `IPV6_ADDRFORM`. [RebirthRoot ↗](https://github.com/xplicit-dev/RebirthRoot) v1.2.1 makes it the default method (no boot-settle or CPU-load gate), and it is ported on HONOR HES-W00 (`6.12.81`) and documented for the Nothing Phone 2; see the per-device rows for exact builds. Hyunwoo Kim ([@v4bel ↗](https://github.com/V4bel)) reported the class and published the [UAR research repository ↗](https://github.com/V4bel/UAR); he also reported full root from `untrusted_app` on a Galaxy S26 Ultra (`SM-S948N`, `S948NKSU6ZZKU`, One UI 9.5 beta), but that Android exploit is withheld until Galaxy devices are patched, so it is not a target here. Ported runs are recorded per build: RebirthRoot on a Nothing Phone 2 `5.10.252`, the kpgc10kai port on `PD2618` `6.12.58` (22 race tries, 11/11 hits) and on `PYB110` `6.18.21` (verified 2026-12-17). A failed attempt can leave the kernel unstable and needs a reboot.

</details>

### IPv6 fraggap · CVE-2026-53362

**In plain language:** a UDPv6 socket using `MSG_SPLICE_PAGES` can make the kernel write 15 bytes past the end of an `sk_buff`'s linear area into `skb_shared_info`, and that write can be aimed at credential and SELinux state. [AwesomeHyper/CVE-2026-53362 ↗](https://github.com/AwesomeHyper/CVE-2026-53362) is a source-only full shell-domain chain for OnePlus 16 (`PYB110`, `6.18.21-android17-5-g5489049a8442-ab16881216-4k`) that ends in KernelSU late-load and restoring SELinux Enforcing. It is a **single-build** research chain, not a multi-device loader.

**What it permits:** uid 0 with a KernelSU late-load where the exact offsets, shell-domain tracefs leak and manager module are available. The upstream run used FinaSU's `libksud.so` and required `oplus_secure_guard_new` to be unloaded first; a different kernel build or an app-domain start needs new offsets and a separate leak.

<details>
<summary>Technical details and sources</summary>

The bug is in `__ip6_append_data()`'s paged allocation path (`net/ipv6/ip6_output.c`), introduced by `773ba4fe9104` and triggerable after `ce650a166335`; the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-53362) lists fixed stable releases including `6.18.38`. The chain uses `IPV6_RTHDR` 320 B + `IPV6_MTU=1287` + `UDP_CORK` + `splice(919)` and `splice(20)` to overwrite `shinfo[8..14]` (`frag_list`), arm64 TBI1 to restore the top byte of the pointer, and five `sock_rmem_free` 32-bit writes to set all four cap sets to `0x7fffffff` and clear `selinux_state.enforcing`. Upstream records one clean boot ending in `/system/bin/su -c id` returning `uid=0(root)` with `u:r:ksu:s0` and `enforce=1`. Match the exact `uname -r`; do not reuse these constants on another build.

</details>

### DirtyWrap · CVE-2026-145930

**In plain language:** kTLS builds each record from copied memory plus spliced page-cache pages, and only a cursor left by the previous call keeps `send()` out of the spliced pages. By making `send()` start exactly where the last entry ends, an unprivileged process can make the kernel overwrite the cached copy of a file it may only read, for example a setuid binary. [LSPrivilege ↗](https://github.com/LSPosed/LSPrivilege) ships it as an experimental backend and [WrapGate ↗](https://github.com/canc3s/WrapGate) exposes it as a gated CLI. It is a **generic Linux** primitive, not a device-specific Android loader.

**What it permits:** memory-only privilege escalation where kTLS is reachable. LSPrivilege requires aarch64, unpatched `CONFIG_TLS`, `CONFIG_KPROBES`, `CONFIG_SECURITY_SELINUX_DEVELOP`, a loadable unsigned module (`CONFIG_RANDSTRUCT_NONE`) and the `crash_dump`/`vendor_modprobe` SELinux rules; upstream states it is not cold-device verified.

<details>
<summary>Technical details and sources</summary>

Disclosed by Juan Agustin Niccolini on oss-security on 2026-12-16 and introduced with `d829e9c4112b` (v4.20). The fix `80a141905909` ("tls: set the copy cursor before cloning plaintext") is in mainline `7.4-rc6` and in `6.1.195`, `6.6.165`, `6.12.122`, `6.18.68` and `7.3.9`. The 5.10 and 5.15 long-term branches were retired that week, so they receive no fix. The block-only mitigation is `install tls /bin/false` plus unloading `bonding` and `tls`; a plain blacklist does not stop `bonding` from pulling the module in, and hosts with `CONFIG_TLS=y` cannot use the workaround at all. Because Android loaders need a reachable kTLS path and a loadable module, a range match is a probe candidate rather than proof of support. See the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-145930), the [WrapGate preflight gates ↗](https://github.com/canc3s/WrapGate/blob/main/README_EN.md) and the [LSPrivilege backend notes ↗](https://github.com/LSPosed/LSPrivilege#backends).

</details>

### Adreno GPU · CVE-2025-21479

**In plain language:** a Qualcomm GPU authorization bug lets specific Adreno commands run without proper permission, which device-specific ports turn into privilege escalation. For example, [zenfone9-root ↗](https://github.com/RamenFast/zenfone9-root) names an exact ASUS build; other Snapdragon devices should not be assumed compatible. GPU and kernel modifications can be risky. Some ports write kernel text and restore it, so a crash mid-run is a harder failure than a lost race.

**What it permits:** a root shell or KernelSU late-load, depending on the port. The CVE record lists many affected Snapdragon platforms, but that is not a device support list.

<details>
<summary>Technical details and sources</summary>

Qualcomm disclosed this GPU micronode memory-corruption issue (CWE-863, incorrect authorization) in its [June 2025 bulletin ↗](https://docs.qualcomm.com/product/publicresources/securitybulletin/june-2025-bulletin.html). Firmware fixes and vendor integration vary; see the [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2025-21479) and [ASUS reports ↗](./devices/asus.md).

</details>

### Telecom · CVE-2026-49881

**In plain language:** an Android 17 Telecom service bug grants elevated service privileges, useful as a first stage but **not** kernel root by itself. [LSPromise ↗](https://github.com/LSPosed/LSPromise) combines it with DirtyFrag to reach root; its authors report testing the initial Android 17 release on Pixel 10 and say Pixel 6a does not work. The Telecom flaw (Android 17, [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-49881)) was addressed in the September 2026 security bulletin; both stages must be applicable.

<details>
<summary>Technical details and sources</summary>

See the [original LSPromise writeup ↗](https://github.com/LSPosed/LSPromise), [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-49881), and [Pixel compatibility notes ↗](./devices/pixel.md#compatibility-notes). OEM backports and kernel restrictions may block the chain even on a nominally affected Android version.

</details>

## Research, not a compatibility claim

### Aftershock

The [Aftershock preprint ↗](https://arxiv.org/abs/2611.31547) studies delayed Android kernel fixes. Its authors report 17 independently verified local privilege-escalation implementations in Cuttlefish and 12 successful trials out of 14 on Pixel 9 and Pixel 10 across nine CVEs. Those research results do not by themselves establish a publicly available temporary-root loader, manager integration, or compatibility with arbitrary firmware. See the [paper's tables ↗](https://arxiv.org/html/2611.31547) for the tested scope and limitations.

### CVE-2026-80775 and UNNUM-769c88155844

Two additional clean-room studies on OnePlus 16 (`PYB110`, `6.18.21-android17-5-g5489049a8442-ab16881216-4k`) show why a published exploit is not automatically a loader. [AwesomeHyper/CVE-2026-80775 ↗](https://github.com/AwesomeHyper/CVE-2026-80775) drives the `futex_hash_allocate()` initial-reference race (fixed by `ee9dce44362b` in 6.18.33); Stage A's `bpf(BPF_MAP_CREATE)` freeze needs existing root on this device, so its published no-su route first elevates through `CVE-2026-99491`'s tracefs cred patch. [AwesomeHyper/UNNUM-769c88155844 ↗](https://github.com/AwesomeHyper/UNNUM-769c88155844) uses a synthetic-event `long[]` 32-bit length wrap for a deterministic cross-page OOB write into a reclaimed PTE page, with on-device shell-domain LPE and KernelSU gate runs; it ships research tools rather than a packaged one-tap app. Both are pinned to `6.18.21` constants, and neither establishes support for another build.

### CVE-2026-55319

Google describes a possible privilege escalation involving memory corruption in `thread_free`. The [November 2026 Pixel bulletin ↗](https://source.android.com/docs/security/bulletin/pixel/2026/2026-11-01) identifies the subcomponent as **LK** and states that Pixel security patch levels of `2026-11-05` or later address the bulletin. The [CVE record ↗](https://www.cve.org/CVERecord?id=CVE-2026-55319) does not provide an exact vulnerable device/build list. A public Android proof of concept, root implementation, or hardware-tested temporary-root solution was not established from the sources consulted. Do not infer Linux-kernel or device support from the disclosure.

## Root shell versus KernelSU late-load

A **root shell** means the exploit has produced a process running as UID 0 for the current boot. It does not by itself provide a root manager, module support, or app-level `su`. Some ports stop there.

A **KernelSU late-load** additionally loads a KernelSU (or compatible manager) module into the running kernel, so the manager can grant `su` to apps and load modules for the session. It still disappears on a full reboot.

**Shizuku and ADB are not root.** Shizuku and ADB shell run as the `shell` user (UID 2000). Loaders use them as a launchpad to reach the kernel bug; the privilege escalation itself comes from the vulnerability. A loader that only works over ADB or Shizuku has not demonstrated anything beyond what the kernel exploit achieved.

## Check the evidence

1. Match the model, build, full `uname -r` and page size when specified.
2. Read the loader's live support notes and distinguish hardware results from profiles or emulator tests.
3. Read the [safety and recovery guide ↗](./guide.md#troubleshooting-and-faq). A successful root session can still leave files and settings behind after reboot.
