import assert from 'node:assert/strict'
import { basename } from 'node:path'
import { indexDevices } from '../docs/.vitepress/data/devices.ts'
import { indexModules } from '../docs/.vitepress/data/modules.ts'
import { parseTable, section } from '../docs/.vitepress/data/markdown-table.ts'
import { escapeHtml, explainMatch, filterDevices, highlightHtml, loaderLabel, modelOf } from '../docs/.vitepress/theme/filters.ts'

/**
 * The three things a build cannot catch on its own:
 *
 * 1. A table row that the loader skips, so it silently never reaches the site.
 * 2. A duplicate id, which becomes a duplicate Vue key in the explorer.
 * 3. Search merging two different model codes into one result.
 *
 * Everything else — malformed rows, unknown statuses, missing sections, type
 * errors — already fails during `bun run check` or `bun run build`.
 */

const files = (await Array.fromAsync(
  new Bun.Glob('docs/devices/*.md').scan({ cwd: process.cwd(), absolute: true }),
)).sort()

/** Rows in one source table, parsed exactly as the loader parses it. */
const tableRows = (text: string, file: string, marker: string, columns: number): number => {
  const found = section(text, marker)
  if (!found) return 0
  const subsection = found.lines.findIndex(line => line.startsWith('### '))
  return parseTable(subsection === -1 ? found.lines : found.lines.slice(0, subsection), file, found.startLine, columns).rows.length
}

const pages = await Promise.all(
  files.filter(file => !file.endsWith('/index.md'))
    .map(async file => ({ file, text: await Bun.file(file).text() })),
)
const devices = await indexDevices(pages.map(({ file, text }) => ({ url: `/devices/${basename(file, '.md')}`, src: text })))
const deviceRows = pages.reduce((total, { file, text }) =>
  total
  + tableRows(text, file, '## Supported builds', 3)
  + tableRows(text, file, '### Upstream kernel profiles', 2), 0)
assert.equal(devices.length, deviceRows, 'every device row is indexed')

const moduleFile = 'docs/modules/index.md'
const moduleText = await Bun.file(moduleFile).text()
const modules = await indexModules([{ src: moduleText }])
assert.equal(modules.length,
  ([['## Module list', 4], ['## App list', 4], ['## Not recommended', 3]] as const)
    .reduce((count, [marker, columns]) => count + tableRows(moduleText, moduleFile, marker, columns), 0),
  'every module and app row is indexed')

assert.equal(new Set(devices.map(entry => entry.id)).size, devices.length, 'device ids are unique')
assert.equal(new Set(modules.map(entry => entry.id)).size, modules.length, 'module ids are unique')

// Two devices with different model codes must never collapse into one result.
const text = (entry: (typeof devices)[number]): string =>
  [entry.name, ...entry.columns.map(column => column.html)].join(' ')
assert(devices.some(entry => /PD2415/.test(text(entry)) && /^(vivo|iQOO)/.test(entry.name)), 'the vivo PD2415 row exists')
assert(!filterDevices(devices, { q: 'OPD2415' }).some(entry => /^(vivo|iQOO)/.test(entry.name)),
  'a search for OPD2415 does not return the vivo PD2415 row')

// The finder surfaces model, kernel and loader at the top of the card and paints
// the query on it, so a reader never excavates the match from the card body.
const s24Ultra = devices.find(entry => modelOf(entry).includes('SM-S928B'))
assert(s24Ultra, 'the Galaxy S24 Ultra International row exists')
assert.equal(modelOf(s24Ultra), 'SM-S928B', 'the model column is read as plain text whatever the brand page calls it')
assert.equal(loaderLabel(s24Ultra), 'Root My Galaxy', 'the loader label drops its `;` caveats')
assert.equal(s24Ultra.loaderUrl, 'https://github.com/BuSung-dev/Root-My-Galaxy',
  'a loader named without a link resolves to the same project linked elsewhere in the index')

// The loader link is surfaced on the card, so its extraction must survive the
// Markdown link syntax it arrives in — and the documented fallbacks must link.
const zenfone9 = devices.find(entry => entry.name === 'ASUS Zenfone 9')
assert(zenfone9, 'the ASUS Zenfone 9 row exists')
assert.equal(zenfone9.loaderUrl, 'https://github.com/CKwasd/zenfone9-ghostlock', 'a Markdown loader link is extracted as the loader URL')
const pixel11 = devices.find(entry => entry.name.startsWith('Pixel 11,'))
assert(pixel11, 'the Pixel 11 row exists')
assert.equal(pixel11.loaderUrl, 'https://github.com/alex193a/Root-My-Pixel', 'the documented Pixel loader fallback carries its URL')
const profile = devices.find(entry => entry.kind === 'profile')
assert(profile?.loaderUrl.includes('LSPrivilege'), 'kernel profiles link the upstream LSPrivilege list')

// Loaders are shown once, in the spec list: the `Loader:` clause is stripped
// from card fields, but the caveat that shared the clause must survive.
const columnsText = (entry: typeof devices[number]): string => entry.columns.map(column => column.html).join(' ')
assert(!columnsText(zenfone9).includes('Loader:'), 'the loader clause is not repeated in the card fields')
assert(!columnsText(zenfone9).includes(zenfone9.loaderUrl), 'the loader link is not repeated in the card fields')
const extended = devices.find(entry => entry.name.startsWith('Galaxy S25 (Extended'))
assert(extended, 'the Galaxy S25 Extended row exists')
assert(columnsText(extended).includes('exact-match profile available'), 'the caveat after a stripped loader clause is kept')
assert(!pixel11.columns.some(column => column.label === 'Loader'), 'the documented Pixel loader is not injected as a duplicate field')
const sharkMoto = devices.find(entry => entry.loader.startsWith('Shark-Moto'))
assert(sharkMoto, 'a Shark-Moto row exists')
assert.equal(sharkMoto.loaderUrl, 'https://github.com/CYB3R0ID694/Shark-Moto', 'a bare loader name resolves to its curated project link')
assert(filterDevices(devices, { q: 'zenfone9-ghostlock' }).some(entry => entry.name === 'ASUS Zenfone 9'),
  'searching a loader name still finds its device after the clause is stripped from fields')
const oneplusLoader = devices.find(entry => entry.loader.startsWith('ghostlock-oneplus'))
assert(oneplusLoader, 'a ghostlock-oneplus row exists')
assert.equal(oneplusLoader.loaderUrl, 'https://github.com/JoinChang/ghostlock-oneplus', 'ghostlock-oneplus resolves to its project link')
const s24Match = explainMatch(s24Ultra, 'SM-S928B')
assert.equal(s24Match.fuzzy, false, 'an exact model search is not approximate')
assert(s24Match.reasons.some(reason => reason.label === 'Model match' && reason.value === 'SM-S928B'),
  'a model search explains itself as a model match')
assert.equal(highlightHtml('<code>SM-S928B</code>', 'sm-s928b'), '<code><mark>SM-S928B</mark></code>',
  'highlighting paints the term and keeps the original case')
assert.equal(highlightHtml('<a href="/devices/samsung#SM-S928B">notes</a>', 'SM-S928B'),
  '<a href="/devices/samsung#SM-S928B">notes</a>', 'highlighting never touches tag attributes')
assert.equal(highlightHtml('SM-S928B', 'S928'), 'SM-S928B', 'a term inside a longer code is not painted')
assert.equal(escapeHtml('<b>Galaxy</b>'), '&lt;b&gt;Galaxy&lt;/b&gt;', 'plain text is escaped before highlighting')

// The site guide is a subset of README.md: setup path plus links, not a second catalog.
const guide = await Bun.file('docs/guide.md').text()
assert(guide.includes('## What is temporary root?'), 'guide keeps the intro')
assert(guide.includes('## Tools and managers'), 'guide keeps the tools catalog')
assert(guide.includes('## Quick start'), 'guide keeps quick start')
assert(guide.indexOf('## Quick start') < guide.indexOf('## Tools and managers'), 'quick start comes before the tools catalog')
assert(!guide.includes('How the loaders work'), 'guide does not copy CVE route tables')
assert(!guide.includes('Widely used engines'), 'guide does not copy the engines jump list')
assert(guide.includes('## Troubleshooting and FAQ'), 'guide keeps FAQ')
assert(guide.includes('](/devices/#find-a-device)'), 'guide links the in-app device finder')
assert(!guide.includes('](https://awesome-temporary-root.pages.dev/devices/'), 'guide finder links stay same-origin')
const readme = await Bun.file('README.md').text()
assert(readme.includes('](https://awesome-temporary-root.pages.dev/devices/#find-a-device)'), 'README finder links go to the public site')
assert(readme.includes('[Device finder ↗]'), 'README marks the web finder as off-page')
assert(readme.includes('[Modules and apps ↗]'), 'README marks the modules page as off-page')
assert(readme.includes('[Samsung Galaxy ↗](docs/devices/samsung.md)'), 'README marks brand pages as off-page')
assert(!readme.includes('[Quick start ↗]'), 'same-page quick start has no off-page mark')
assert(guide.includes('[device finder ↗](/devices/#find-a-device)'), 'guide marks the finder as off-page')
assert(guide.includes('](/modules/)'), 'guide links module tables instead of copying them')
assert(guide.includes('[Modules and apps ↗](/modules/)'), 'guide marks the modules page as off-page')
assert(guide.includes('](/vulnerabilities)'), 'guide links CVE write-ups instead of copying patch floors')
assert(guide.includes('[vulnerabilities and methods ↗](/vulnerabilities)'), 'guide marks CVE write-ups as off-page')
assert(guide.includes('[Google Pixel ↗](/devices/pixel)'), 'guide rewrites brand notes to site paths')
assert(!guide.includes('Browse by brand'), 'guide does not copy the README brand loader column')
assert(!guide.includes('web-app-link'), 'guide does not copy the GitHub web-app card')
assert(!guide.includes('As seen on YouTube'), 'guide does not copy the YouTube blurb')

// Page smoke, only when a build output is present.
if (await Bun.file('dist/devices/index.html').exists()) {
  const html = await Bun.file('dist/devices/index.html').text()
  const moduleHtml = await Bun.file('dist/modules/index.html').text()
  assert(html.includes('class="device-card"'), 'device results are server-rendered')
  assert(html.includes('class="spec-list"'), 'device cards carry the model/kernel/loader spec list')
  assert(html.includes('class="kind-quick"'), 'the evidence quick-filter row is rendered')
  assert(html.includes('class="loader-link"'), 'linked loaders render as a link in the spec list')
  assert(html.includes('loader project (external site)'), 'the loader link is labelled as external')
  assert(moduleHtml.includes('class="module-row"'), 'module results are server-rendered')
  // The built counts prove the content loaders' globs reach every page.
  assert(html.includes(`${devices.length} matching`), 'the built device index has every row')
  assert(moduleHtml.includes(`${modules.length} matching`), 'the built module index has every row')
  assert(await Bun.file('dist/guide.html').exists(), 'the generated guide is built')
  const llmsTxt = await Bun.file('dist/llms.txt').text()
  assert(llmsTxt.includes('Base URL: https://awesome-temporary-root.pages.dev/'), 'llms.txt carries the v2.1 Base URL header')
  assert(!/\{[a-zA-Z]+\}/.test(llmsTxt), 'no unexpanded template tokens leak into llms.txt')
  assert(llmsTxt.includes('](https://awesome-temporary-root.pages.dev/guide.md)'), 'llms.txt links stay absolute')
}

console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows.`)
