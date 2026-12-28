---
title: Nothing
description: Temporary-root device reports, exact firmware builds, and compatibility notes for Nothing phones, including tested loaders and status details.
---

# Nothing

Nothing Phone (3a) uses [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) with exact build matching. The CMF Phone 1 has a [LSPrivilege](https://github.com/LSPosed/LSPrivilege) report.

## Status definitions

Status labels describe the evidence, not a guarantee. See [status definitions](./index.md#status-definitions).

## Supported builds

| Device / status | Model or codename | Build or kernel / loader |
| --- | --- | --- |
| Nothing Phone (3a) / (3a) Pro<br><kbd>Tested</kbd> | Asteroids | `6.1.172`<br>Loader: [CVE-2026-98260-Asteroids](https://github.com/arkylin/CVE-2026-98260-Asteroids) (`CVE-2026-98260`; patches unexported symbols in the KernelSU `.ko`, then `finit_module`; KernelSU 3.3.1 late-load) |
| Nothing Phone (3a)<br><kbd>Tested</kbd> | A059 / Asteroids | `B4.1-260618-1048`, `6.1.157-android14-11-g82d681c9b06b-ab14634535`<br>Loader: [Root My Device (tqmane)](https://github.com/tqmane/Root-My-Device) |
| CMF Phone 1<br><kbd>User Reported</kbd><br>[Source](https://github.com/fynks/awesome-temporary-root/issues/39) | Tetris / Nothing A015 (TetrisTUR) | `Tetris-B4.1-260928-1140-TUR` (Nothing OS 4.1, Android 16, `BP2A.250605.031.A3`, SPL `2026-10-01`), `6.1.162-android14-11-g65896c4edca1-ab15242664` (4 KB pages)<br>Loader: [LSPrivilege](https://github.com/LSPosed/LSPrivilege) v1.2 (pre-release), auto-matched built-in profile; KernelSU `v3.3.1 (32680-5)`, Jailbreak mode / LKM; root working, SELinux Enforcing |
| Nothing Phone 2 (RebirthRoot)<br><kbd>Tested</kbd><br>[Source](https://github.com/xplicit-dev/RebirthRoot) | Pong | Nothing OS `4.1` / Android 16, build `B4.1-261014-1615`, `5.10.252-android12-9-00029-g6315c5776365-ab15925896`<br>Loader: [RebirthRoot](https://github.com/xplicit-dev/RebirthRoot) v1.2.1 (`CVE-2026-143466` TCP Use-After-Rebirth over Shizuku, the new default; then a SU-manager `libksud.so` handoff). The older `CVE-2026-143204` method stays selectable and still needs the 120 s boot-settle and CPU-load gates. A failed pass needs a reboot |

Upstream reference: [Nothing Phone (3a) supported target](https://github.com/tqmane/Root-My-Device/blob/main/devices/nothing-phone-3a/README.md#supported-target). [MuraByte v1.0.8](https://github.com/murordev/MuraByte/releases/tag/v1.0.8) separately lists `Asteroids-C5.0-261106-1007` (Android 17 / Nothing OS 5.0) for A059/A059P with kernel `6.1.172-android14-11-g4538f521463f-ab16467005`; its release notes explicitly say this profile has not been run through MuraByte on a device, so it remains a profile candidate, not another tested row.

### Upstream kernel profiles

[LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) ships these `uname -r` profiles. They are candidates until a hardware run is reported here. Run the app's vulnerability check and stop if it fails.

| Device | Kernel (`uname -r`) |
| --- | --- |
| Nothing Phone (3a) Pro (A059P) | `6.1.157-android14-11-g82d681c9b06b-ab14634535` |
| Nothing Phone (3a) / (3a) Pro | `6.1.172-android14-11-g4538f521463f-ab16467005` |
| Nothing Phone 3 | `6.6.102-android15-8-gab8eb70a71b8-ab14350911-4k` |
| CMF Phone 2 Pro | `6.1.162-android14-11-g65896c4edca1-ab15242664` |

## Compatibility notes

- [LSPrivilege](https://github.com/LSPosed/LSPrivilege/blob/main/docs/kernel_profiles/SUPPORTED_DEVICES.md) also lists Nothing Phone (3a) Pro (`A059P`, `6.1.157-android14-11-g82d681c9b06b-ab14634535`), Nothing Phone (3a) / (3a) Pro (`6.1.172-android14-11-g4538f521463f-ab16467005`) and Nothing Phone 3 (`6.6.102-android15-8-gab8eb70a71b8-ab14350911-4k`) profiles. They are candidates until a hardware run is recorded here; the CMF Phone 1 profile in the table above has a hardware report.
- The [CMF Phone 1 (Tetris) report](https://github.com/fynks/awesome-temporary-root/issues/39) reached working KernelSU root with LSPrivilege (then named GhostLock App) v1.2 on Nothing OS 4.1. The SELinux bypass took about 5 seconds and sometimes needed a few retries, and the reporter saw a kernel panic when running the loader after charging. Match the exact build and kernel string; do not carry this result over to other Nothing or CMF builds.
- Build `B4.1-260810-1153` is supported upstream, but the verified run was on `B4.1-260618-1048`.
- Build `C5.0-260915-2123` is allowlisted upstream, but its root flow is not verified.

### Upstream refresh (2026-12-27)

- The Phone 2 row is a `CVE-2026-143204` (Use-After-Rebirth) hardware result. It is unrelated to the `6.1`/`6.6` GhostLock and timer profiles above, so do not carry any of their offsets across.
- RebirthRoot v1.2.1 (2026-12-24, versionCode 18) makes `CVE-2026-143466` the default method. Unlike `143204` it needs no boot-settle or CPU-load gate. It also moves the open trigger sockets into a root-owned holder, so root survives stopping Shizuku or turning off USB debugging; the holder lasts until the next reboot, and only the `143466` path gets that carry-over. The `143204` path keeps its 120 s boot-settle and CPU-load readiness gates. Upstream still names one tested device, the Phone 2 (`Pong`) on `B4.1-261014-1615`.
- [LSPrivilege](https://github.com/LSPosed/LSPrivilege) (formerly GhostLock App) supplies the multi-brand profiles above. Its 2026-12-26 build added the `6.1.172` Nothing Phone (3a) / (3a) Pro profile and now ships 218 `uname -r` profiles plus the experimental DirtyWrap backend.

Return to [Supported Devices](./index.md) or the [complete guide](../guide.md#supported-devices).
