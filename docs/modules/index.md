---
title: Modules and Apps
description: Late-load KernelSU module and root app compatibility reports, risk reduction rules, and unsupported modules on temporary root.
---

# Modules and Apps

Temporary root can run modules that mount files or hook apps after Android starts. It usually cannot run modules that need early boot, boot-script replacement, kernel drivers, or partition writes.

Late-loaded KernelSU has no `init.rc` injection, module `preinit`, `post-fs-data` event, safe-mode detection, or boot-log capture. `late-load.d`, `post-mount.d`, `service.d`, and `boot-completed.d` scripts still run. Samsung DEFEX and KDP can block modules that work on other devices.

<ModuleExplorer />

## Status labels

| Status | Meaning |
| --- | --- |
| Working | Reported to work without major issues. |
| Occasional issues | Generally works, but may conflict with other modules or settings. |
| Device-dependent | Works on some devices, but may cause bugs, reboots, or other issues on certain models. |
| Not recommended | Reported serious issues. Avoid on temporary root. |
| Needs testing | Not enough reports yet. |

Entries are User Reported unless marked Maintainer Verified. Special-attention modules (the modded HyperOS launcher and the control-center and system-app mods that need Core Patch N) generally work on Xiaomi/Redmi devices but may cause compatibility issues on certain POCO devices. Install Core Patch N first.

## Module list

<details>
<summary>View complete module list table</summary>


| Name | Category | Status | Notes |
| --- | --- | --- | --- |
| [Magic Mount (7a72)](https://github.com/KernelSU-Modules-Repo/meta-mm) | Metamodules | Working | Repository archived but still installable; it is the reference metamodule (see the [Morphe manager](https://github.com/MorpheApp/morphe-manager) for the actively maintained Mount path). |
| [Magic Mount-rs](https://github.com/Tools-cx-app/meta-magic_mount-rs) | Metamodules | Working | |
| [Morphe Mount-Install Modules](https://github.com/MorpheApp/morphe-manager) | Metamodules | Working | Install path is chosen by the Morphe manager; keep a copy of the previous module set before switching mount modes. |
| [OverlayFS Enhanced](https://github.com/RipperHybrid/meta-overlayfsx) | Metamodules | Working | |
| [Hybrid Mount](https://github.com/Hybrid-Mount/meta-hybrid_mount) | Metamodules | Working | New. |
| [NoMount-Suite](https://github.com/Bouteillepleine/NoMount-Suite) | Metamodules | Working | New. |
| [NeoZygisk](https://github.com/JingMatrix/NeoZygisk) | Zygisk | Working | Maintainer Verified. |
| [NyaZygisk v2.6](https://github.com/HSSkyBoy/NyaZygisk) | Zygisk | Working | [User report](https://github.com/fynks/awesome-temporary-root/issues/36) on Redmi Note 14 4G (tanzanite); Zygisk injection verified, including after 16 full reboots with root reacquired each time. |
| [OnyxZygisk](https://github.com/OnyxZygisk/OnyxZygisk) | Zygisk | Device-dependent | |
| [ReZygisk](https://github.com/PerformanC/ReZygisk) | Zygisk | Device-dependent | |
| [ZNNext](https://github.com/VeryBaaad/ZNNext) | Zygisk | Working | |
| [Zygisk Assistant](https://github.com/snake-4/Zygisk-Assistant) | Zygisk | Working | |
| [Zygisk Next](https://github.com/Dr-TSNG/ZygiskNext) | Zygisk | Working | |
| [Zygisk Sui](https://github.com/XiaoTong6666/Sui) | Zygisk | Working | Do not run alongside KernelSU without reading both projects. |
| [LSPosed](https://github.com/LSPosed/LSPosed) | Xposed | Device-dependent | Requires a compatible Zygisk provider. May cause occasional GPS issues. |
| [NexAlloy](https://github.com/NexAlloy/NexAlloy) | Xposed | Working | |
| [Spicy EX](https://github.com/amarinne/spicy-ex) | Xposed | Working | |
| [NewHookVip](https://github.com/Xposed-Modules-Repo/top.hookvip.pro) | Xposed | Working | |
| [Vector v2.2](https://github.com/JingMatrix/Vector) | Xposed | Device-dependent | May bootloop on some setups. |
| [Vector-SR](https://github.com/byemaxx/Vector-SR) | Xposed | Device-dependent | Enabling via soft reboot may fully reboot some devices. |
| [AlwaysStrong v1.0.6.1](https://gitlab.com/Evokerr/AlwaysStrong) | Hiding | Working | Bundles TEESimulator-RS and Play Integrity Fork. [User report](https://github.com/fynks/awesome-temporary-root/issues/40) on Redmi Note 14 Pro 5G (malachite); activated from KernelSU after a soft reboot and kept working through repeated soft and hard reboots with root reacquired each time. |
| [Device Spoof Labs](https://github.com/yubunus/DeviceSpoofLab-Magisk) | Hiding | Device-dependent | One UI 9: disable spoofing first if soft reboots occur. |
| [DeviceSpoofLab-Hooks](https://github.com/yubunus/DeviceSpoofLab-Hooks) | Hiding | Working | |
| [HMA-OSS (Hide My Applist)](https://github.com/frknkrc44/HMA-OSS) | Hiding | Working | Often enough for hiding. No banking or Play Integrity guarantee. |
| [pairipfix](https://github.com/ahmedmani/pairipfix) | Hiding | Device-dependent | |
| [Play Integrity Fix](https://github.com/KOWX712/PlayIntegrityFix) | Hiding | Working | |
| [Play Integrity Fork](https://github.com/osm0sis/PlayIntegrityFork) | Hiding | Working | |
| [ReSuSFS](https://github.com/ahmed-alnassif/ReSuSFS) | Hiding | Device-dependent | |
| [TEESimulator](https://github.com/JingMatrix/TEESimulator) | Hiding | Occasional issues | |
| [TreatWheel](https://github.com/lsMikepls/treatwheel) | Hiding | Device-dependent | |
| [Tricky Store OSS](https://github.com/beakthoven/TrickyStoreOSS) | Hiding | Working | |
| [VBMeta Disguiser](https://github.com/Astoritin/VBMetaDisguiser) | Hiding | Working | |
| [COPG Spoof](https://github.com/AlirezaParsi/COPG) | Hiding | Working | New. |
| [Device Faker](https://github.com/Seyud/device_faker) | Hiding | Working | New. |
| [iUnlocker tool](https://github.com/i-Taylo/iUnlockerGL) | Hiding | Working | New. |
| [VD-Google](https://github.com/VD171/VD-Google) | Hiding | Working | New. |
| [Yurikey Manager](https://github.com/Yurii0307/yurikey) | Hiding | Working | New. |
| [Re-Malwack](https://github.com/ZG089/Re-Malwack) | Ad blocking | Working | |
| [StevenBlock](https://github.com/mikropsoft/StevenBlock) | Ad blocking | Working | |
| [Systemless Adblocker (Sürüm)](https://github.com/Magisk-Modules-Alt-Repo/systemless-adblocker) | Ad blocking | Working | |
| [ZN-hostsredirect](https://github.com/aviraxp/ZN-hostsredirect) | Ad blocking | Working | |
| [LightningDSP (JamesDSP fork) v6.7.1](https://github.com/zahahah/LightningDSP) | Audio | Working | |
| [PIXAML v0.9.6](https://github.com/zahahah/PIXAML) | Audio | Working | |
| [ViPER4Android (likelikeslike)](https://github.com/likelikeslike/ViPER4Android) | Audio | Occasional issues | Follow the install order. It expects KernelSU. |
| [Global Icon Pack](https://github.com/RichardLuo0/global-icon-pack-android) | Visual | Needs testing | |
| [iOS Emoji for Android](https://github.com/Keinta15/Magisk-iOS-Emoji) | Visual | Working | |
| [Bye-Blur](https://github.com/LeanxModulostk/Bye-Blur) | Visual | Working | New. |
| [Azenith](https://github.com/Liliya2727/AZenith) | Gaming | Device-dependent | |
| [PerfGame](https://github.com/adivenxnataly/PerfGame) | Gaming | Working | |
| [Uperf Game Turbo](https://github.com/yc9559/uperf) | Gaming | Working | Userspace performance controller by yc9559; its source has not changed since 2022 and module builds of it circulate in community repos. Avoid voltage or clock changes on locked devices. |
| [Spoof Root Temporary](https://github.com/LeanxModulostk/LeanSpoof) | Gaming | Working | New. |
| [HyperFPS](https://github.com/askzzxiaomi1122-tech/HyperFPS) | Gaming | Working | New. |
| [CatSmoker](https://github.com/catsmoker/catsmoker-app) | Performance | Working | |
| [DalvikHyperthreading](https://github.com/LeanxModulostk/DalvikHyperthreading) | Performance | Working | |
| [Encore Tweaks](https://github.com/Rem01Gaming/encore) | Performance | Working | |
| [HyperOptimize](https://github.com/TatshSiow/HyperOptimize) | Performance | Occasional issues | Avoid combining with modules that modify the same parameters. |
| [Universal GMS Doze](https://github.com/gloeyisk/universal-gms-doze) | Performance | Working | |
| [HyperCool](https://github.com/yudharn/HyperCool) | Performance | Working | |
| [KernelSU Tuner](https://github.com/ylh440104/KernelSU-Tuner) | Performance | Working | Avoid voltage or clock changes on locked devices. |
| [Dex2oat optimizer](https://github.com/iamlooper/dex2oat-optimizer) | Performance | Working | New. |
| [Small Battery](https://github.com/LeanxModulostk/SmallBattery) | Performance | Working | New. |
| [Xiaomi Surge MCA Bypass Charging](https://github.com/cramqin/Xiaomi17BypassChargingModule) | Performance | Device-dependent | New; only verified on Xiaomi 17; requires Surge MCA charging architecture. |
| [PerfMTK](https://github.com/JUANIMAN/PerfMTK) | Performance | Device-dependent | New. |
| [HyperBatteryInfo](https://github.com/hinzdc/HyperBatteryInfo) | Performance | Working | New. |
| [UnityFix](https://github.com/LeanxModulostk/UnityFix) | Performance | Working | New. |
| [Xtreme Battery Saver](https://github.com/Magisk-Modules-Alt-Repo/Xtreme-Battery-Saver) | Performance | Working | New. |
| [MediaTek Mali GPU Governor](https://github.com/Seyud/Mediatek_Mali_GPU_Governor) | Performance | Device-dependent | New. |
| [SnapPerf](https://github.com/aetherdev01/SnapPerf) | Performance | Device-dependent | New. |
| [EnforceDoze](https://github.com/Akylas/EnforceDoze) | Performance | Working | New. |
| [AshResXcue (AshLooper)](https://github.com/RipperHybrid/AshLooper) | Bootloop protection | Occasional issues | Uninstall other bootloop protectors first. |
| [YetAnotherBootloopProtector](https://github.com/Magisk-Modules-Alt-Repo/YetAnotherBootloopProtector) | Bootloop protection | Occasional issues | May conflict with other bootloop protection modules; uninstall existing ones first. |
| [abootloop](https://github.com/Magisk-Modules-Alt-Repo/abootloop) | Bootloop protection | Occasional issues | New; may conflict with other bootloop protection modules; uninstall existing ones first. |
| [Always Trust User Certificates](https://github.com/NVISOsecurity/AlwaysTrustUserCerts) | Patches and tools | Working | |
| [Block OTA Update](https://github.com/manhgdev/Block-OTA-Update) | Patches and tools | Device-dependent | May need a device-specific fork. |
| [CaptureSposed](https://github.com/99keshav99/CaptureSposed) | Patches and tools | Needs testing | |
| [ClearBox](https://github.com/FLYCOM-E/ClearBox) | Patches and tools | Working | |
| [KernelSU Grant Toast](https://github.com/NativeStar/KernelSUGrantToast) | Patches and tools | Device-dependent | |
| [KernelSU Toolkit](https://github.com/rifsxd/ksu_toolkit) | Patches and tools | Working | |
| [KsuWebUI](https://github.com/adivenxnataly/KsuWebUI) | Patches and tools | Working | |
| [QuickSwitch](https://github.com/skittles9823/QuickSwitch) | Patches and tools | Needs testing | |
| [ih8SecureLock](https://github.com/j-hc/ih8SecureLock) | Patches and tools | Needs testing | Zygisk `FLAG_SECURE` bypass replacing archived `FlagSecurePatcher`; Android 10 to 17. |
| [TrustAnyCert](https://github.com/gorkemgun/TrustAnyCert) | Patches and tools | Needs testing | Installing CA certificates changes trust. |
| [Zygisk Detach](https://github.com/j-hc/zygisk-detach) | Patches and tools | Working | Requires a working Zygisk provider. |
| [SELinux Permissiver](https://github.com/wahyu6070/Selinux-Permissiver) | Patches and tools | Working | New. |
| [Partition Backup](https://github.com/rhythmcache/partition-backup) | Patches and tools | Working | New. |
| [Enable MIUI ADB](https://github.com/Ylarod/enable-miui-adb) | HyperOS / MIUI | Working | |
| [HyperSpring v3.1.2](https://github.com/olilio3/HyperSpring) | HyperOS / MIUI | Working | Requires NeoZygisk and Vector. [User report](https://github.com/fynks/awesome-temporary-root/issues/35) on Redmi Note 14 4G (tanzanite). |
| [HyperOS Keyboard Gap Fix](https://github.com/IRDcode/hyperos-keyboard-gap-fix) | HyperOS / MIUI | Working | New. |
| [Hide Gesture Line](https://github.com/Haoyu-UT/HyperOS-Tweak-Modules) | HyperOS / MIUI | Working | New. |
| [HyperOS Old Control Center](https://github.com/gignorie/HyperOS-Old-Control-Center) | HyperOS / MIUI | Working | New. |
| [HyperChanger](https://github.com/ColdP/HyperChanger) | HyperOS / MIUI | Device-dependent | New; HyperOS 4 exclusive. |
| [Fxxk-MiBrowser](https://github.com/DuhMatt/Fxxk-MiBrowser) | HyperOS / MIUI | Working | New. |
| [HyperHome](https://github.com/1812z/HyperHome) | HyperOS / MIUI | Working | New. |
| [AutoExpand](https://github.com/Xposed-Modules-Repo/io.github.kvmy666.autoexpand) | HyperOS / MIUI | Working | New. |
| [IsleNotify](https://github.com/wenyi401/IsleNotify) | HyperOS / MIUI | Device-dependent | New. |
| [Hide HyperOS4 Traffic Arrows](https://github.com/Xposed-Modules-Repo/com.zyn.hidehyperostrafficarrows) | HyperOS / MIUI | Device-dependent | New; HyperOS 4 exclusive. |
| [Punch-hole Download Progress](https://github.com/hxreborn/punch-hole-download-progress) | HyperOS / MIUI | Working | New. |
| [HyperSide](https://github.com/mikudayoooooooo/HyperSideBar) | HyperOS / MIUI | Working | New. |
| [HyperAlive](https://github.com/Askt-clot/HyperAlive) | HyperOS / MIUI | Working | New. |
| ASKS Disabler (Quantum) | Samsung / One UI | Working | No public repository was found for this module during the latest link check, so confirm its provenance before installing. |
| [No Volume Warning](https://github.com/zahahah/No-Volume-Warnings) | Pixel | Working | |
| [Tailscale module](https://github.com/anasfanani/magisk-tailscaled) | Network | Working | |
| [Crond4Android](https://github.com/powerAn2020/crond4android) | Utilities | Needs testing | |
| [pm-install-from-anywhere](https://github.com/1ndevelopment/pm-install-from-anywhere) | Utilities | Needs testing | |
| [KernelNoSu](https://github.com/fatalcoder524/kernelnosu) | Utilities | Working | New. |
| [Auto USB](https://github.com/Shuos118/Auto-USB) | Utilities | Working | New. |

</details>

## App list

<details>
<summary>View complete app list table</summary>


| Name | Category | Status | Notes |
| --- | --- | --- | --- |
| [AdClose](https://github.com/zjyzip/AdClose) | Ad blocking | Working | |
| [AdGuard Certificate](https://github.com/AdguardTeam/adguardcert) | Ad blocking | Working | |
| [amznkiller](https://github.com/hxreborn/amznkiller) | Ad blocking | Working | |
| [bindhosts](https://github.com/bindhosts/bindhosts) | Ad blocking | Working | |
| [Facebook App Ads Remover](https://github.com/Loukious/FacebookAppAdsRemover) | Ad blocking | Working | |
| [Gmail Hide Ads](https://github.com/MrxSiN/GmailHideAds) | Ad blocking | Working | |
| [Google Play Store Adblock](https://github.com/hxreborn/playstore-adblock) | Ad blocking | Working | |
| [XLR8 Guard](https://github.com/Xposed-Modules-Repo/io.xlr8labs.guard) | Ad blocking | Working | New. |
| [ZFont 3](https://play.google.com/store/apps/details?id=com.htetznaing.zfont2&pli=1) | Visual | Device-dependent | |
| [App Manager](https://github.com/MuntashirAkon/AppManager) | Patches and tools | Working | |
| [ChromeKt](https://github.com/JingMatrix/ChromeXt) | Patches and tools | Working | |
| [Core Patch N](https://github.com/LSPosed/CorePatch) | Patches and tools | Working | Required before installing special-attention modules. |
| [De-Bloater](https://github.com/sunilpaulmathew/de-bloater) | Patches and tools | Working | |
| [Device Spoof Labs (app)](https://github.com/yubunus/DeviceSpoofLab-Hooks/releases) | Patches and tools | Device-dependent | One UI 9: disable spoofing first if soft reboots occur. |
| [Duck USB](https://github.com/Bouteillepleine/DuckUSB) | Patches and tools | Needs testing | |
| [Enable Screenshot](https://github.com/LSPosed/DisableFlagSecure) | Patches and tools | Device-dependent | May reboot on some builds. |
| [Franco Kernel Manager](https://play.google.com/store/apps/details?id=com.franco.kernel) | Patches and tools | Working | Avoid kernel or voltage changes on locked devices. |
| [IAmNotADeveloper](https://github.com/xfqwdsj/IAmNotADeveloper) | Patches and tools | Working | |
| [MT Manager](https://mt2.cn/download/) | Patches and tools | Working | Avoid editing system files on locked devices. |
| [NoPhotoPickerAPI](https://github.com/yureitzk/NoPhotoPickerAPI) | Patches and tools | Working | |
| [NoStorageRestrict](https://github.com/DanGLVK/NoStorageRestrict) | Patches and tools | Working | |
| [Scene](https://omarea.com/#/) | Patches and tools | Working | Avoid kernel or voltage changes on locked devices. |
| [Simple Flag Secure](https://github.com/ShivamXD6/Simple-Flag-Secure) | Patches and tools | Working | New. |
| [Update Locker](https://github.com/Xposed-Modules-Repo/ru.mike.updatelocker) | Patches and tools | Working | |
| [Zygisk Detach (app)](https://github.com/j-hc/zygisk-detach-app) | Patches and tools | Working | |
| [Shizuku-Next](https://github.com/rushiranpise/Shizuku-Next) | Patches and tools | Working | New. |
| [USB Arsenal](https://github.com/ravindu644/USB-Arsenal) | Patches and tools | Working | New. |
| [GMS Flags Reborn](https://github.com/polodarb/GMS-Flags-Reborn) | Patches and tools | Working | New. |
| [AxManager](https://github.com/fahrez182/AxManager) | Patches and tools | Working | New. |
| [NexFusion](https://github.com/a092devs/NexFusion) | Patches and tools | Working | New. |
| [GameGuardian](https://gameguardian.net/) | Patches and tools | Working | New. |
| [AppManagerNG](https://github.com/SysAdminDoc/AppManagerNG) | Patches and tools | Working | New. |
| [VD-Installer](https://github.com/VD171/VD-Installer) | Patches and tools | Working | New. |
| [Lucky Patcher](https://www.luckypatchers.com/) | Patches and tools | Working | New. |
| [HyperBackground](https://github.com/Solomonstery/HyperBackground) | HyperOS / MIUI | Working | |
| [HyperCeiler](https://github.com/ReChronoRain/HyperCeiler) | HyperOS / MIUI | Working | Disable "Icon in Settings"; a bug can multiply the icon (up to 1021 copies) and crash Settings, and the change is not reverted. |
| [HyperControl](https://github.com/Orynnx/HyperControl) | HyperOS / MIUI | Working | |
| [HyperCopy](https://github.com/1812z/HyperCopy) | HyperOS / MIUI | Working | |
| [HyperDuo](https://github.com/yixing233/HyperDuo) | HyperOS / MIUI | Working | |
| [HyperEternity](https://github.com/GeMugi/Hyper-Eternity) | HyperOS / MIUI | Working | New. |
| [HyperGlow](https://github.com/amarinne/hyperglow) | HyperOS / MIUI | Working | Requires Spicy EX. |
| [HyperHand](https://github.com/Xposed-Modules-Repo/io.github.zpan2327.hyperhand) | HyperOS / MIUI | Working | New. |
| [HyperHelper](https://github.com/Xposed-Modules-Repo/dev.lackluster.mihelper) | HyperOS / MIUI | Working | |
| [HyperIsland](https://github.com/1812z/HyperIsland) | HyperOS / MIUI | Working | |
| [HyperLight](https://github.com/KiminonawaResa/HyperLight) | HyperOS / MIUI | Working | Disable "Icon in Settings"; same icon-multiplication bug as HyperCeiler. |
| [HyperLock](https://github.com/LXRylex/HyperLock) | HyperOS / MIUI | Working | Requires HyperDuo. |
| [HyperLyric](https://github.com/limczhh/HyperLyric) | HyperOS / MIUI | Working | |
| [HyperNav](https://github.com/N01-r0/HyperNav) | HyperOS / MIUI | Device-dependent | New; .zip version supports a limited device range; use .apk version if unsupported. |
| [HyperPrivacy](https://github.com/12dora/hyper-privacy) | HyperOS / MIUI | Working | New. |
| [HyperStack](https://github.com/cramqin/HyperStack) | HyperOS / MIUI | Working | |
| [HyperUnlocked](https://github.com/ukriu/HyperUnlocked) | HyperOS / MIUI | Working | |
| [MeowPower](https://github.com/Xposed-Modules-Repo/io.github.yuhj319.meowpower) | HyperOS / MIUI | Working | |
| [PigLauncher](https://github.com/dinopig1219/PigLauncher) | HyperOS / MIUI | Working | POCO exclusive. |
| [Power11](https://github.com/LuigiColantuono/Power11) | HyperOS / MIUI | Working | New. |
| [XApps](https://github.com/Leekin2/XApps) | HyperOS / MIUI | Working | |
| [APPLock-R](https://github.com/1812z/APPLock-R) | HyperOS / MIUI | Working | |
| [FuckPrivacyGuard](https://github.com/zeroedx/fuckPrivacyGuard) | HyperOS / MIUI | Working | |
| [HyperDesktop](https://github.com/the-marox/HyperDesktopUnlock) | HyperOS / MIUI | Working | Upstream project is HyperDesktopUnlock. |
| [Core Patch N for One UI 9](https://github.com/igorcv88/CorePatch-OneUI9) | Samsung / One UI | Working | |
| [Dressroom Advanced](https://github.com/BlueOutside/Dressroom-Advanced) | Samsung / One UI | Working | |
| [KnoxPatch](https://github.com/salvogiangri/KnoxPatch) | Samsung / One UI | Working | |
| [OneUI Settings Hook](https://github.com/HeheJuice/OneUI-Settings-Hook) | Samsung / One UI | Working | |
| [OneUIX](https://github.com/SoClear/OneUIX) | Samsung / One UI | Working | |
| [Migrate-OSS](https://github.com/BaltiApps/Migrate-OSS) | Backup | Working | |
| [NeoBackup](https://github.com/NeoApplications/Neo-Backup) | Backup | Working | |
| [VD Backup](https://github.com/VD171/VD-Backup) | Backup | Working | New. |
| [AFWall+](https://github.com/ukanth/afwall) | Network | Working | Bad firewall rules can cut off ADB. |
| [Net Switch](https://github.com/Rem01Gaming/net-switch) | Network | Working | |
| [SettingsFirewall](https://github.com/canyie/SettingsFirewall) | Network | Working | |
| [Biometric Bypass](https://github.com/hxreborn/biometric-bypass) | Biometrics | Working | |
| [Fingerprint Catalog](https://github.com/custombeta/fingerprint-cataloge) | Biometrics | Working | |
| [AlternativeUnlockXposed](https://github.com/leohearts/AlternativeUnlockXposed) | Utilities | Working | |
| [AutoPurge Pro](https://github.com/yunyu614/AutoPurge-Pro) | Utilities | Working | New. |
| [BatteryTool v1.2.0](https://github.com/Domi04151309/BatteryTool) | Utilities | Working | [User report](https://github.com/fynks/awesome-temporary-root/issues/34) on Redmi Note 14 4G (tanzanite). |
| [Cleaner Royall](https://github.com/AraafRoyall/Cleaner-Royall) | Utilities | Working | |
| [Clipboard Whitelist](https://github.com/fei-ke/ClipboardWhitelist) | Utilities | Working | |
| [ClipShield](https://github.com/klmmlk/KernelSU-ClipShield) | Utilities | Working | New. |
| [AClipBoardManager (ClipVault)](https://github.com/Xposed-Modules-Repo/com.clipvault.app) | Utilities | Working | |
| [DarQ Reborn](https://github.com/Arora-Sir/DarQ-Reborn) | Utilities | Working | Works through Shizuku or root; the LSPosed part is only needed for apps that block force-dark. |
| [Disable Target API Block](https://github.com/buttercookie42/DisableTargetAPIBlock) | Utilities | Working | |
| [FuckDevicePolicy](https://github.com/liyafe1997/FuckDevicePolicy) | Utilities | Working | |
| [Iconify](https://github.com/Mahmud0808/Iconify) | Utilities | Working | |
| [IslandRecorder](https://github.com/wxxsfxyzm/IslandRecorder) | Utilities | Working | Miuix-style HyperOS Super Island recorder. |
| [RamStatusBar](https://github.com/GJR787878/RamStatusBar) | Utilities | Working | |
| [OpenManager](https://github.com/uamo11/OpenManager) | Utilities | Working | |
| [PosterDroid](https://github.com/p4lemoon/PosterDroid) | Utilities | Working | |
| [Privacy Kit Lite](https://github.com/Mohithash/privacy-kit-lite) | Utilities | Working | |
| [Cleaner Cache](https://github.com/taamarin/cleaner) | Utilities | Working | New. |
| [Sortify](https://github.com/xCaptaiN09/Sortify) | Utilities | Working | New. |
| [Modules manager](https://github.com/MRepoApp/MRepo) | Utilities | Working | New. |
| [FerryQR](https://github.com/lcebot/ferryqr) | Utilities | Working | New. |
| [IntentX](https://github.com/wxxsfxyzm/IntentX) | Utilities | Working | New. |
| [MiXplorer](https://mixplorer.com/) | Utilities | Working | New. |
| [CleanShare](https://github.com/hxreborn/cleanshare) | Other | Working | |
| [Discover Ads Filter / Feed Filter](https://github.com/hxreborn/discover-ads-filter) | Other | Working | |
| [FreeUnlock](https://github.com/TheWhiteDog9487/FreeUnlock) | Other | Working | |
| [Frosty](https://github.com/Drsexo/Frosty) | Other | Working | Possible wake-lock issues. |
| [FuckMeta](https://github.com/fzer0x/FuckMeta) | Other | Working | |
| [Morphe](https://github.com/MorpheApp/morphe-manager) | Other | Working | |
| [Re:X](https://github.com/Xposed-Modules-Repo/one.dot.rex) | Other | Working | |
| [Re: TeleVip](https://github.com/Dream1Works/Re-TeleVIP) | Other | Working | New. |
| [Remember My Sort](https://github.com/hxreborn/remember-my-sort) | Other | Working | |
| [ReVancedXposed_Spotify](https://github.com/TheWinner02/ReVancedXposed_Spotify) | Other | Working | |
| [SpotifyNext](https://github.com/Xposed-Modules-Repo/cc.meteormc.spotifynext) | Other | Working | |
| [Eclipse 2](https://github.com/somilkhan/Eclipse-2) | Other | Working | New. |
| [InstaEclipse](https://github.com/Xposed-Modules-Repo/ps.reso.instaeclipse) | Other | Working | |
| [TiktokPatchXposed](https://github.com/hik0w/TiktokPatchXposed) | Other | Working | |
| [WA Enhancer](https://github.com/WaEnhancerX/WaEnhancer) | Other | Working | |
| [WaDeepDark](https://github.com/Dhangofa/WaDeepDark) | Other | Working | |
| [WaEnhancer X](https://github.com/WaEnhancerX/WaEnhancerX) | Other | Needs testing | Duplicate listing for `WaEnhancerX/WaEnhancer`; install from that canonical repository. |
| [WAPlusXposed](https://github.com/RevealedSoulEven/WAPlusXposed) | Other | Working | |
| [YouTube ReVanced](https://github.com/Zy0x/YouTube-Revanced/) | Other | Working | Check reports before updating. |
| [YouTubeAdAway](https://github.com/wanam/YouTubeAdAway) | Other | Working | Source repository is archived; the [Xposed-Modules-Repo listing](https://github.com/Xposed-Modules-Repo/ma.wanam.youtubeadaway) still serves releases. |
| [LiveCaptionTranslate](https://github.com/Furkan-Tsc/LiveCaptionTranslate) | Other | Working | New. |
| [MessengerEx](https://github.com/C10udburst/MessengerEx) | Other | Working | New. |
| [MSGhost](https://github.com/KabilDja/MSGhost) | Other | Working | New. |

</details>

## Not recommended

| Name | Status | Notes |
| --- | --- | --- |
| [Vector below v2.2](https://github.com/JingMatrix/Vector) | Not recommended | |
| [PrivacySpace](https://github.com/GeekTR/PrivacySpace) | Not recommended | |
| [SusFS](https://github.com/sidex15/susfs4ksu-module) | Not recommended | |
| [Magisk](https://github.com/topjohnwu/Magisk) | Not recommended | Direct Install on a locked bootloader can permanently hardbrick. |
| [KonaBess-Next](https://github.com/KonaBess-Next/KonaBess-Next) | Not recommended | Reported permanent hardbrick risk. |

Older KonaBess is also outdated. Avoid GPU voltage or clock changes on locked devices. Magisk itself is not malware, but Direct Install assumes an unlocked bootloader. Confirmed problematic so far: none.

## Reducing module risk

1. Confirm `su -c id` works and the manager opens.
2. Install one module, then soft reboot. A soft reboot keeps root. A full reboot clears it.
3. Test the feature before adding the next module.

Do not install a framework, Zygisk provider, several Xposed modules, and a kernel tweaker in one pass. If the phone bootloops, you will not know which one caused it. Leave loader autorun off until the module set is known good.

If a HyperOS module causes app problems, uninstall it in KernelSU and soft reboot. Open Settings, then Apps, then the affected app. Uninstall updates and clear data. Reboot if needed.

Module indexes: [LSPosed module repository](https://modules.lsposed.org/) and [MMRL](https://github.com/MMRLApp/MMRL). They do not test late-load compatibility.

Return to the [complete guide](../guide.md#modules).
