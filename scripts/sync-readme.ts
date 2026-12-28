// Generate docs/guide.md from README.md on every dev and build run. Do not hand-edit docs/guide.md.
const readmePath = `${import.meta.dir}/../README.md`;
const guidePath = `${import.meta.dir}/../docs/guide.md`;

const readme: string = await Bun.file(readmePath).text();

// Rewrite repo-relative GitHub paths so the same Markdown renders in VitePress under docs/.
const body: string = readme
  .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
  .replace(/<!--\s*web-app-link:start\s*-->[\s\S]*?<!--\s*web-app-link:end\s*-->\r?\n?/g, "")
  .replaceAll("docs/public/images/", "/images/")
  // The site is dark-only, so collapse scheme-adaptive pictures to their dark
  // asset. README itself stays adaptive because GitHub renders it with its
  // own light/dark theme.
  .replace(/<source media="\(prefers-color-scheme: light\)" srcset="\/images\/ghost-light\.svg">\r?\n/g, "")
  .replace(/<source media="\(prefers-color-scheme: dark\)" srcset="\/images\/ghost-dark\.svg">\r?\n/g, "")
  .replaceAll('src="/images/ghost-light.svg"', 'src="/images/ghost-dark.svg"')
  .replaceAll("](docs/", "](")
  .replaceAll("](./docs/", "](")
  .replaceAll("](LICENSE)", "](https://github.com/fynks/awesome-temporary-root/blob/main/LICENSE)")
  .replaceAll("](./LICENSE)", "](https://github.com/fynks/awesome-temporary-root/blob/main/LICENSE)")
  .replaceAll("](CONTRIBUTING.md)", "](https://github.com/fynks/awesome-temporary-root/blob/main/CONTRIBUTING.md)")
  .replaceAll("](./CONTRIBUTING.md)", "](https://github.com/fynks/awesome-temporary-root/blob/main/CONTRIBUTING.md)")
  .trimStart()
  .replace(/\s*$/, "\n");

const page: string = `---
title: Complete Guide
description: Temporary-root basics, safety, supported devices, tools, modules, quick start, troubleshooting, and sources.
---

<!-- Generated from README.md by scripts/sync-readme.ts. Edit README.md, not this file. -->

${body}`;

// Skip writing when unchanged so VitePress dev does not loop on file watcher events.
const current = await Bun.file(guidePath).text().catch(() => null);
if (current !== page) {
  // Bun.write creates docs/ when it is missing.
  await Bun.write(guidePath, page);
  console.log("[sync-readme] README.md -> docs/guide.md");
}
