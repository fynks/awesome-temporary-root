import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Run after `bun run build`: validates the generated manifest, icon files and
// service-worker precache.
const manifest = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'))
const worker = await readFile('dist/sw.js', 'utf8')

for (const key of ['id', 'name', 'short_name', 'description', 'lang', 'start_url', 'scope', 'display', 'theme_color', 'background_color']) {
  assert(manifest[key], `manifest.${key} is set`)
}
assert.equal(manifest.start_url, '/')
assert.equal(manifest.scope, '/')
const purposes = new Set(manifest.icons.map(icon => icon.purpose ?? 'any'))
for (const purpose of ['any', 'maskable', 'monochrome']) assert(purposes.has(purpose), `${purpose} icon declared`)
for (const shortcut of manifest.shortcuts ?? []) assert(shortcut.url.startsWith('/'), `shortcut ${shortcut.url} is in scope`)

// Every referenced PNG exists with the declared dimensions and MIME type.
const icons = [...manifest.icons, { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }]
for (const icon of icons.filter(icon => icon.type === 'image/png')) {
  const buffer = await readFile(`dist${icon.src}`)
  assert.equal(buffer.toString('ascii', 1, 4), 'PNG', `${icon.src} is a PNG`)
  assert.equal(`${buffer.readUInt32BE(16)}x${buffer.readUInt32BE(20)}`, icon.sizes, `${icon.src} dimensions`)
  assert(worker.includes(icon.src.slice(1)), `${icon.src} is precached`)
}
for (const file of ['offline.html', 'manifest.webmanifest', 'favicon.ico']) {
  assert(worker.includes(file), `${file} is precached`)
}

console.log(`PWA checks passed (${icons.length} icons).`)
