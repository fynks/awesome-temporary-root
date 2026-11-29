import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import devicesLoader from '../docs/.vitepress/data/devices.data.ts'
import modulesLoader from '../docs/.vitepress/data/modules.data.ts'
import { filterDevices, filterModules } from '../docs/.vitepress/theme/filters.ts'

const files = Array.fromAsync(new Bun.Glob('docs/devices/*.md').scan()).then(list => list.map(file => `${process.cwd()}/${file}`))
const devices = await devicesLoader.load(await files)
const modules = await modulesLoader.load([`${process.cwd()}/docs/modules/index.md`])
const deviceTables = await Promise.all((await files).filter(file => !file.endsWith('/index.md')).map(async file => {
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
assert(filterDevices(devices, 'OPD2415 64560', 'OnePlus', 'Experimental').some(entry => entry.name.includes('Pad 3')))
assert(filterDevices(devices, 'Sony Xperia 5 IV', '', 'Upstream profile').length === 1)
assert(filterDevices(devices, 'Root My Pixel', 'Google Pixel', '').length > 0)
assert.equal(filterDevices(devices, 'OPD2415', 'Google Pixel', '').length, 0)
assert(filterModules(modules, 'Magisk', 'Not recommended', 'Not recommended', 'Not recommended').some(entry => entry.notes.includes('hardbrick')))
assert.equal(filterModules(modules, 'certainly-not-a-module-name', '', '', '').length, 0)
console.log(`Indexed ${devices.length} device rows and ${modules.length} module/app rows; search and filters passed.`)
