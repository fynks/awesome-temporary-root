import assert from 'node:assert/strict'
import { basename } from 'node:path'
import { indexDevices } from '../docs/.vitepress/data/devices.ts'
import { indexModules } from '../docs/.vitepress/data/modules.ts'
import { parseTable, section } from '../docs/.vitepress/data/markdown-table.ts'
import { filterDevices } from '../docs/.vitepress/theme/filters.ts'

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

// Page smoke, only when a build output is present.
if (await Bun.file('dist/devices/index.html').exists()) {
  const html = await Bun.file('dist/devices/index.html').text()
  const moduleHtml = await Bun.file('dist/modules/index.html').text()
  assert(html.includes('class="device-card"'), 'device results are server-rendered')
  assert(moduleHtml.includes('class="module-row"'), 'module results are server-rendered')
  // The built counts prove the content loaders' globs reach every page.
  assert(html.includes(`${devices.length} matching`), 'the built device index has every row')
  assert(moduleHtml.includes(`${modules.length} matching`), 'the built module index has every row')
  assert(await Bun.file('dist/guide.html').exists(), 'the generated guide is built')
}

console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows.`)
