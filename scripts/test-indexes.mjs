import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import devicesLoader from '../docs/.vitepress/data/devices.data.ts'
import modulesLoader from '../docs/.vitepress/data/modules.data.ts'
import {
  buildQueryState,
  filterDevices,
  filterModules,
  parseDiagnostics,
  parseQueryState,
  provenanceOf,
} from '../docs/.vitepress/theme/filters.ts'

const files = (await Array.fromAsync(new Bun.Glob('docs/devices/*.md').scan())).map(file => `${process.cwd()}/${file}`)
const devices = await devicesLoader.load(files)
const modules = await modulesLoader.load([`${process.cwd()}/docs/modules/index.md`])

// Every Markdown table row is indexed; nothing is silently dropped.
const deviceTables = await Promise.all(files.filter(file => !file.endsWith('/index.md')).map(async file => {
  const text = await readFile(file, 'utf8')
  const main = text.split('## Supported builds')[1].trimStart().split('\n\n')[0]
  const profiles = text.split('### Upstream kernel profiles')[1]?.split(/^## /m)[0] ?? ''
  return [main, profiles].reduce((count, table) => count + Math.max(0, table.split('\n').filter(line => line.startsWith('|')).length - 2), 0)
}))
assert.equal(devices.length, deviceTables.reduce((a, b) => a + b, 0), 'every device row is indexed')
const moduleText = await readFile('docs/modules/index.md', 'utf8')
const moduleRows = ['Module list', 'App list', 'Not recommended'].reduce((count, heading) => {
  const table = moduleText.split(`## ${heading}`)[1].split(/^## /m)[0]
  return count + table.split('\n').filter(line => line.startsWith('|')).length - 2
}, 0)
assert.equal(modules.length, moduleRows, 'every module and app row is indexed')

// Stable, unique identifiers for Vue keys.
assert.equal(new Set(devices.map(entry => entry.id)).size, devices.length, 'device ids are unique')
assert.equal(new Set(modules.map(entry => entry.id)).size, modules.length, 'module ids are unique')

// Status vocabulary, provenance separation, source URLs and sanitized HTML.
const VOCABULARY = new Set([
  'Maintainer Verified', 'User Reported', 'Tested', 'Experimental',
  'Upstream profile', 'Unverified candidate', 'Not supported', 'Unknown',
])
for (const entry of devices) {
  for (const status of entry.statuses) assert(VOCABULARY.has(status), `unknown status "${status}" on ${entry.name}`)
  if (entry.statuses.includes('Upstream profile')) {
    assert.equal(provenanceOf(entry), 'profile', `${entry.name}: profile entry stays profile-only`)
  }
  if (entry.sourceUrl) assert(/^https?:\/\//.test(entry.sourceUrl), `${entry.name}: source URL is http(s)`)
  for (const column of entry.columns) {
    assert(!/<script|\son\w+\s*=|javascript:/i.test(column.html), `${entry.name}: unsafe HTML`)
  }
}

// Every date in device sources is a real ISO calendar date.
for (const file of files) {
  for (const [, value] of (await readFile(file, 'utf8')).matchAll(/\b(\d{4}-\d{2}-\d{2})\b/g)) {
    const [y, m, d] = value.split('-').map(Number)
    const date = new Date(Date.UTC(y, m - 1, d))
    assert(date.getUTCMonth() === m - 1 && date.getUTCDate() === d, `invalid date ${value} in ${file}`)
  }
}

// Search and filters.
assert(filterDevices(devices, 'OPD2415 64560', 'OnePlus', 'Experimental').some(entry => entry.name.includes('Pad 3')))
assert.equal(filterDevices(devices, 'Sony Xperia 5 IV', '', 'Upstream profile').length, 1)
assert(filterDevices(devices, 'Root My Pixel', 'Google Pixel', '').length > 0)
assert.equal(filterDevices(devices, 'OPD2415', 'Google Pixel', '').length, 0)
assert(filterModules(modules, 'Magisk', 'Not recommended', 'Not recommended', 'Not recommended').some(entry => entry.notes.includes('hardbrick')))
assert.equal(filterModules(modules, 'certainly-not-a-module-name', '', '', '').length, 0)
for (const level of ['hardware', 'experimental', 'profile']) {
  assert(filterDevices(devices, '', '', '', { provenance: level }).every(entry => provenanceOf(entry) === level), `${level} filter`)
}

// URL query state round-trips.
assert.deepEqual(parseQueryState(buildQueryState({ q: 'OPD2415', brand: 'OnePlus', status: '' })), { q: 'OPD2415', brand: 'OnePlus' })

// Pasted getprop / uname output is parsed client-side.
const diag = parseDiagnostics('[ro.product.model]: [SM-S948B]\n[ro.product.device]: [m3q]\n6.12.30-android16-5-pd30ff70-abogkiS948BXXS4AZHL-4k\n4096')
assert.equal(diag.model, 'SM-S948B')
assert.equal(diag.device, 'm3q')
assert.equal(diag.kernel, '6.12.30-android16-5-pd30ff70-abogkiS948BXXS4AZHL-4k')
assert.equal(diag.pageSize, '4096')

console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows; data, search and filter checks passed.`)
