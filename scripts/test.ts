import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { glob, readFile } from 'node:fs/promises'
import devicesLoader from '../docs/.vitepress/data/devices.data.ts'
import modulesLoader from '../docs/.vitepress/data/modules.data.ts'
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

const files = (await Array.fromAsync(glob('docs/devices/*.md'))).map(file => `${process.cwd()}/${file}`)
const devices = await devicesLoader.load(files)
const modules = await modulesLoader.load([`${process.cwd()}/docs/modules/index.md`])

/** Rows in one source table, parsed exactly as the loader parses it. */
const tableRows = (text: string, file: string, marker: string, columns: number): number => {
  const found = section(text, marker)
  if (!found) return 0
  const subsection = found.lines.findIndex(line => line.startsWith('### '))
  return parseTable(subsection === -1 ? found.lines : found.lines.slice(0, subsection), file, found.startLine, columns).rows.length
}

const pages = await Promise.all(
  files.filter(file => !file.endsWith('/index.md'))
    .map(async file => ({ file, text: await readFile(file, 'utf8') })),
)
const deviceRows = pages.reduce((total, { file, text }) =>
  total
  + tableRows(text, file, '## Supported builds', 3)
  + tableRows(text, file, '### Upstream kernel profiles', 2), 0)
assert.equal(devices.length, deviceRows, 'every device row is indexed')

const moduleFile = 'docs/modules/index.md'
const moduleText = await readFile(moduleFile, 'utf8')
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
if (existsSync('dist/devices/index.html')) {
  const html = await readFile('dist/devices/index.html', 'utf8')
  const moduleHtml = await readFile('dist/modules/index.html', 'utf8')
  assert(html.includes('class="device-card"'), 'device results are server-rendered')
  assert(html.includes('class="module-row"') || moduleHtml.includes('class="module-row"'), 'module results are server-rendered')
  assert(existsSync('dist/guide.html'), 'the generated guide is built')
}

console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows.`)
