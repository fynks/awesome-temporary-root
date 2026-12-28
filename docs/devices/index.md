---
title: Supported Devices
description: Overview of temporary-root hardware reports, status definitions, and upstream support tables by brand.
---

# Find a Device

Status shows who reported the result and what happened; a profile is not a confirmed target, and a newer release does not inherit older results. Match the full `uname -r`: kernel build, page size, and vendor hardening can differ on the same Android release; missing versions are unknown.

<DeviceExplorer />

## Status definitions

| Status | Meaning |
| --- | --- |
| <kbd>Maintainer Verified</kbd> | Maintainer-confirmed hardware result with linked report. |
| <kbd>User Reported</kbd> | Community hardware report with linked evidence; not maintainer-verified. |
| <kbd>Tested</kbd> | Upstream-documented hardware run on this exact target. |
| <kbd>Experimental</kbd> | Partial, shell-only, or unstable result. |
| <kbd>Upstream profile</kbd> | Upstream kernel profile; no documented hardware run. |
| <kbd>Unverified candidate</kbd> | Matching kernel profile; model unconfirmed on hardware. |
| <kbd>Not supported</kbd> | Exact-build run failed: no root, target refused, or kernel reported patched. |

The finder groups statuses into **hardware-tested**, **experimental**, **profile only**, and **not supported**; row notes give the outcome. QEMU runs, vulnerability checks, and profiles are not hardware results, and a panic does not prove a patched kernel.

## Browse by brand

- [Samsung Galaxy ↗](./samsung.md)
- [Google Pixel ↗](./pixel.md)
- [OnePlus ↗](./oneplus.md)
- [OPPO ↗](./oppo.md)
- [Realme ↗](./realme.md)
- [vivo and iQOO ↗](./vivo.md)
- [Xiaomi and Redmi ↗](./xiaomi.md)
- [ASUS ↗](./asus.md)
- [Nothing ↗](./nothing.md)
- [Honor ↗](./honor.md)
- [HMD and Nokia ↗](./nokia.md)
- [Amazon, NVIDIA, Meta, Meizu, PICO, Rokid, and TCL ↗](./other.md)
- [Other brands ↗](./other-brands.md)

## Live upstream tables

Loaders change support more often than this index. Check your exact model, build, and `uname -r` against the [curated upstream feeds ↗](../guide.md#live-upstream-tables).

Return to the [complete guide ↗](../guide.md#supported-devices).
