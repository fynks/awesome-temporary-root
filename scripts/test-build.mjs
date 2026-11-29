import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const home = await readFile('dist/index.html', 'utf8')
const devices = await readFile('dist/devices/index.html', 'utf8')
const modules = await readFile('dist/modules/index.html', 'utf8')
const worker = await readFile('dist/sw.js', 'utf8')
const chunks = await readdir('dist/assets/chunks')

assert(home.includes('atr-home-page'), 'home layout class is rendered')
assert(devices.includes('class="device-card"'), 'device results are server-rendered')
assert(modules.includes('class="module-row"'), 'module results are server-rendered')
for (const name of ['DeviceExplorer', 'ModuleExplorer']) {
  const chunk = chunks.find(file => file.startsWith(`${name}.`) && file.endsWith('.js'))
  assert(chunk, `${name} has a separate chunk`)
  assert(!home.includes(`href="/assets/chunks/${chunk}"`), `${name} is not preloaded on the home page`)
  assert(worker.includes(chunk), `${name} remains available in the offline cache`)
}
for (const page of ['index.html', 'devices/index.html', 'devices/samsung.html', 'modules/index.html']) {
  assert(worker.includes(page), `${page} remains available in the offline cache`)
}
console.log('Home preloads, server-rendered explorers, and offline precache checks passed.')
