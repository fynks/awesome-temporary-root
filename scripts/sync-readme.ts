// Generate docs/guide.md from selected README.md sections.
// Device tables, modules, and CVE write-ups stay on their own pages; this
// script copies the setup path (what it is, verify, tools, quick start, FAQ)
// and inserts links instead of duplicating those catalogs.
// Do not hand-edit docs/guide.md.

const readmePath = `${import.meta.dir}/../README.md`
const guidePath = `${import.meta.dir}/../docs/guide.md`

const readme: string = await Bun.file(readmePath).text()

/** Slice one `##` section, not including the next `##`. */
const h2 = (title: string): string => {
  const heading = `## ${title}`
  const start = readme.indexOf(`\n${heading}\n`)
  if (start < 0) throw new Error(`README.md is missing ${heading}`)
  const from = start + 1
  const rest = readme.slice(from + heading.length)
  const next = rest.search(/\n## /)
  return (next < 0 ? readme.slice(from) : readme.slice(from, from + heading.length + next)).trim()
}

/** Slice a `###` block out of an already-cut `##` section. */
const h3 = (section: string, title: string): string => {
  const heading = `### ${title}`
  const start = section.indexOf(heading)
  if (start < 0) throw new Error(`README.md is missing ${heading}`)
  const rest = section.slice(start + heading.length)
  const next = rest.search(/\n### /)
  return (next < 0 ? section.slice(start) : section.slice(start, start + heading.length + next)).trim()
}

const dropChrome = (md: string): string =>
  md
    .replace(/\n\[Back to contents\]\(#contents\)/g, "")
    .replace(/<\/details><br>/g, "</details>")
    .replace(/^\s*---\n/, "")
    .replace(/\n---\s*$/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

const important = readme.match(/> \[!IMPORTANT\]\n(?:> .+\n)+/)?.[0]?.trim()
if (!important) throw new Error("README.md is missing the IMPORTANT note")

const pixelWarning = h2("Supported devices").match(/> \[!WARNING\]\n(?:> .+\n)+/)?.[0]?.trim()
if (!pixelWarning) throw new Error("README.md is missing the Pixel 7a warning")

const what = dropChrome(h2("What is temporary root?")).replace(
  /See \[vulnerabilities and methods\]\([^)]+\) for evidence and limitations\.\n\n<details>\s*<summary><strong>How the loaders work<\/strong><\/summary>[\s\S]*?<\/details>\n*/,
  "CVE routes, kernel patch floors, and method limits are on [Vulnerabilities and methods](/vulnerabilities).\n\n",
)

const live = dropChrome(h3(h2("Supported devices"), "Live upstream tables")).replaceAll(
  "this README",
  "this index",
)

const finderApp = "/devices/#find-a-device"
const finderRepo = "https://awesome-temporary-root.pages.dev/devices/#find-a-device"

const devices = `## Supported devices

Match the full kernel release, firmware build, and page size from [Verify your device](#verify-your-device-before-running-anything). A partial match is not enough. If a kernel or tool version is missing, treat it as unknown.

Search reports in the [device finder](${finderApp}), which has status definitions and every brand page.

${pixelWarning}

${live}`

const tools = dropChrome(h2("Tools and managers")).replace(
  "Start with your [brand page](#supported-devices)",
  `Start with the [device finder](${finderApp})`,
)

const modules = `## Modules

Temporary root can run modules that mount files or hook apps after Android starts. It usually cannot run modules that need early boot, boot-script replacement, kernel drivers, or partition writes.

Compatibility tables, status labels, not-recommended entries, and risk-reduction rules live on [Modules and Apps](/modules/):

- [Module list](/modules/#module-list)
- [App list](/modules/#app-list)
- [Not recommended](/modules/#not-recommended)
- [Reducing module risk](/modules/#reducing-module-risk)`

const firmware = dropChrome(h2("Firmware and recovery resources"))

const research = `## Research resources

Method write-ups, patch floors, and CVE evidence are on [Vulnerabilities and methods](/vulnerabilities). Porting notes and primary-source links stay in the [GitHub README](https://github.com/fynks/awesome-temporary-root#research-resources).`

const quick = dropChrome(h2("Quick start")).replace(
  "Use [Supported devices](#supported-devices) for a confirmed starting point",
  `Use the [device finder](${finderApp}) for a confirmed starting point`,
)

const faq = dropChrome(h2("Troubleshooting and FAQ")).replace(
  "find the device in [Supported devices](#supported-devices)",
  `find the device in the [device finder](${finderApp})`,
)

const contrib = dropChrome(h2("Contributing and disclaimer"))

const sources = `## Sources

CVE records, KernelSU docs, and maintainer reports are cited on [Vulnerabilities and methods](/vulnerabilities) and in the [GitHub README](https://github.com/fynks/awesome-temporary-root#sources).`

const body: string = [
  important,
  what,
  devices,
  tools,
  modules,
  firmware,
  research,
  quick,
  faq,
  contrib,
  sources,
]
  .join("\n\n---\n\n")
  .replaceAll("](docs/", "](")
  .replaceAll("](./docs/", "](")
  .replaceAll("](LICENSE)", "](https://github.com/fynks/awesome-temporary-root/blob/main/LICENSE)")
  .replaceAll("](./LICENSE)", "](https://github.com/fynks/awesome-temporary-root/blob/main/LICENSE)")
  .replaceAll("](CONTRIBUTING.md)", "](https://github.com/fynks/awesome-temporary-root/blob/main/CONTRIBUTING.md)")
  .replaceAll("](./CONTRIBUTING.md)", "](https://github.com/fynks/awesome-temporary-root/blob/main/CONTRIBUTING.md)")
  // README points the finder at the public site. The in-app guide uses a
  // same-origin path so preview and production both stay on this deploy.
  .replaceAll(`](${finderRepo})`, `](${finderApp})`)
  .replaceAll("](devices/index.md)", `](${finderApp})`)
  .replace(/\n{3,}/g, "\n\n")
  .replace(/\s*$/, "\n")

const page: string = `---
title: Complete Guide
description: Temporary-root basics, safety, tools, quick start, and troubleshooting. Device reports, modules, and CVE write-ups have their own pages.
---

<!-- Generated from selected README.md sections by scripts/sync-readme.ts. Edit README.md, not this file. -->

${body}`

const current = await Bun.file(guidePath).text().catch(() => null)
if (current !== page) {
  await Bun.write(guidePath, page)
  console.log("[sync-readme] README.md -> docs/guide.md (selected sections)")
}
