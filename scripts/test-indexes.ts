import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import devicesLoader from '../docs/.vitepress/data/devices.data.ts'
import modulesLoader from '../docs/.vitepress/data/modules.data.ts'
import { parseTable, section } from '../docs/.vitepress/data/markdown-table.ts'
import {
  buildQueryState,
  filterDevices,
  isApproximate,
  filterModules,
  KINDS,
  statusIcon,
  matchScore,
  methodOf,
  METHODS,
  parseDiagnostics,
  parseQueryState,
  STATUS_LABELS,
} from '../docs/.vitepress/theme/filters.ts'

const files = (await Array.fromAsync(glob('docs/devices/*.md'))).map(file => `${process.cwd()}/${file}`)
const devices = await devicesLoader.load(files)
const modules = await modulesLoader.load([`${process.cwd()}/docs/modules/index.md`])
const devicePages = files.filter(file => !file.endsWith('/index.md'))

// Every Markdown table row is indexed; nothing is silently dropped. The
// tables are counted with the same parser the loaders use, so a malformed row
// fails here as well instead of only on a build.
const countRows = (text: string, file: string, marker: string, columns: number): number => {
  const found = section(text, marker)
  if (!found) return 0
  // A `###` subsection starts the next table.
  const subsection = found.lines.findIndex(line => line.startsWith('### '))
  const table = subsection === -1 ? found.lines : found.lines.slice(0, subsection)
  return parseTable(table, file, found.startLine, columns).rows.length
}

// Read the pages in parallel, then count parsed rows in one pass.
const devicePagesText = await Promise.all(
  devicePages.map(async file => ({ file, text: await readFile(file, 'utf8') })),
)
const deviceRows = devicePagesText.reduce((total, { file, text }) =>
  total
  + countRows(text, file, '## Supported builds', 3)
  + countRows(text, file, '### Upstream kernel profiles', 2), 0)
assert.equal(devices.length, deviceRows, 'every device row is indexed')

const moduleFile = 'docs/modules/index.md'
const moduleText = await readFile(moduleFile, 'utf8')
assert.equal(modules.length,
  ([['## Module list', 4], ['## App list', 4], ['## Not recommended', 3]] as const)
    .reduce((count, [marker, columns]) => count + countRows(moduleText, moduleFile, marker, columns), 0),
  'every module and app row is indexed')

// Stable, unique identifiers for Vue keys.
assert.equal(new Set(devices.map(entry => entry.id)).size, devices.length, 'device ids are unique')
assert.equal(new Set(modules.map(entry => entry.id)).size, modules.length, 'module ids are unique')

// Status vocabulary, evidence levels, source URLs and sanitized HTML.
for (const entry of devices) {
  for (const status of entry.statuses) assert(status in STATUS_LABELS, `unknown status "${status}" on ${entry.name}`)
  assert(KINDS.includes(entry.kind), `${entry.name}: known evidence level`)
  assert.equal(entry.kind, entry.statuses
    .map(status => STATUS_LABELS[status])
    .sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b))[0] ?? 'hardware', `${entry.name}: strongest evidence level`)
  if (entry.sourceUrl) assert(/^https?:\/\//.test(entry.sourceUrl), `${entry.name}: source URL is http(s)`)
  for (const column of entry.columns) {
    assert(!/<script|\son\w+\s*=|javascript:/i.test(column.html), `${entry.name}: unsafe HTML`)
  }
}

// Every date in device sources is a real ISO calendar date.
for (const file of files) {
  for (const [, value] of (await readFile(file, 'utf8')).matchAll(/\b(\d{4}-\d{2}-\d{2})\b/g)) {
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day))
    assert(date.getUTCMonth() === month - 1 && date.getUTCDate() === day, `invalid date ${value} in ${file}`)
  }
}

// Search and filters: exact build strings, brands, evidence levels and methods.
const pad = devices.find(entry => entry.name.includes('Pad 3') && entry.name.includes('64560'))
assert(pad, 'OnePlus Pad 3 CVE row is indexed')
const padText = [pad.name, pad.kernel, pad.loader, ...pad.columns.map(column => column.html)].join(' ').toLowerCase()
for (const token of ['opd2415', '64560']) assert(padText.includes(token), `Pad 3 row carries ${token}`)
assert.equal(filterDevices([pad], { q: 'OPD2415 64560' }).length, 1, 'model and kernel search')
assert.equal(filterDevices([pad], { q: 'OPD2415' }).length, 1, 'model search')
assert.equal(filterDevices(devices, { q: 'Sony Xperia 5 IV', kind: 'profile' }).length, 1, 'one profile match')
assert.equal(filterDevices(devices, { q: 'OPD2415', brand: 'Google Pixel' }).length, 0, 'facets combine')
for (const kind of KINDS) {
  assert(filterDevices(devices, { kind }).every(entry => entry.kind === kind), `${kind} filter`)
}
// The method facet only offers methods that match rows, and each option filters.
for (const method of new Set(devices.map(methodOf).filter(Boolean))) {
  const matched = filterDevices(devices, { method })
  assert(matched.length > 0, `${method} has matches`)
  assert(matched.every(entry => methodOf(entry) === method), `${method} filter is exact`)
  const named = method === 'Other'
    ? matched.every(entry => !METHODS.some(name => `${entry.loader} ${entry.kernel}`.toLowerCase().includes(name.toLowerCase())))
    : matched.every(entry => `${entry.loader} ${entry.kernel}`.toLowerCase().includes(method.toLowerCase()))
  assert(named, `${method} is named by each row`)
}
assert(METHODS.includes('GhostLock') && METHODS.includes('DirtyFrag'), 'method vocabulary covers the main loaders')
const sorted = filterDevices(devices, { sort: 'name' })
assert(sorted.every((entry, index) => index === 0 || sorted[index - 1].name.localeCompare(entry.name) <= 0), 'name sort')
assert(filterModules(modules, { q: 'Magisk', status: 'Not recommended' }).some(entry => entry.notes.includes('hardbrick')), 'module notes are searchable')
assert.equal(filterModules(modules, { q: 'certainly-not-a-module-name' }).length, 0, 'no match')

// Status icons are per label, not per evidence level: a mere report never
// renders as a full ✓, and an unlabelled row still gets a marker.
const reported = devices.find(entry => entry.statuses.includes('User Reported') && !entry.statuses.includes('Tested'))
assert(reported, 'a User Reported-only row exists')
assert.equal(statusIcon(reported.status), '◐', 'User Reported renders as a half mark')
assert.equal(statusIcon('Tested'), '✓', 'Tested renders as a full mark')
assert.equal(statusIcon('Not supported'), '✕', 'unsupported rows render an ✕')
assert.equal(statusIcon('nonsense'), '·', 'an unknown label still gets a marker')

// Every row resolves to a method bucket, so no row is unreachable by Method.
assert(devices.every(entry => typeof methodOf(entry) === 'string'), 'every row has a method bucket')
assert(devices.some(entry => methodOf(entry) === 'Other'), 'the Other bucket is populated')

// A pasted uname resolves to its own row before any other candidate.
const ownKernel = devices.find(entry => entry.kernel.startsWith('6.1.162'))
assert(ownKernel, 'a 6.1.162 row exists')
assert.equal(matchScore(ownKernel, parseDiagnostics(`[ro.product.model]: [x]\n${ownKernel.kernel}\n4096`)), 4,
  'an exact kernel dump scores 4')

// A typo still finds the device instead of an empty page, and says so.
const typo = filterDevices(devices, { q: 'samsng' })
assert(typo.length > 0, 'a typo still returns rows')
assert.equal(filterDevices(devices, { q: 'samsung' }).every(entry => !isApproximate(['samsung'], entry)), true,
  'an exact query is never marked approximate')
assert.equal(typo.every(entry => isApproximate(['samsng'], entry)), true,
  'a typo-only query is marked approximate')
assert.equal(filterDevices(devices, { q: 'qqqqqqq' }).length, 0, 'gibberish still returns nothing')

// A search ranks by where it matched: the device named comes before its
// brand-mates, which come before a mention buried in a card field.
const ranked = filterDevices(devices, { q: 'redmi' })
assert(/^Redmi/i.test(ranked[0].name), `a name match ranks first (got ${ranked[0].name})`)

// Model and build codes must match exactly: OPD2415 and PD2415 are different
// devices, so no amount of typo tolerance may merge them.
const code = filterDevices(devices, { q: 'OPD2415' })
assert(code.length > 0, 'a model code finds its rows')
assert(code.every(entry => !entry.name.startsWith('vivo')), 'OPD2415 does not pull in the vivo PD2415 row')
assert.equal(code.every(entry => !isApproximate(['OPD2415'], entry)), true, 'a code match is exact, not approximate')
assert.equal(filterDevices(devices, { q: 'PD2415' }).some(entry => entry.name.startsWith('OnePlus Pad 3')), true,
  'PD2415 finds the Pad 3 as well')

// URL query state round-trips, and empty values are dropped.
assert.deepEqual(parseQueryState(buildQueryState({ q: 'OPD2415', brand: 'OnePlus', status: '' })), { q: 'OPD2415', brand: 'OnePlus' })
assert.deepEqual(parseQueryState(buildQueryState({ q: '', brand: '' })), {}, 'empty query state')

// Pasted getprop / uname output is parsed client-side.
const diag = parseDiagnostics('[ro.product.model]: [SM-S948B]\n[ro.product.device]: [m3q]\n6.12.30-android16-5-pd30ff70-abogkiS948BXXS4AZHL-4k\n4096')
assert.equal(diag.model, 'SM-S948B')
assert.equal(diag.device, 'm3q')
assert.equal(diag.kernel, '6.12.30-android16-5-pd30ff70-abogkiS948BXXS4AZHL-4k')
assert.equal(diag.pageSize, '4096')

console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows; data, search and filter checks passed.`)
