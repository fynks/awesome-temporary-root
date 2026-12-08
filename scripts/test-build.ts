import assert from 'node:assert/strict'
import { glob, readFile, readdir } from 'node:fs/promises'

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

// Static HTML quality checks across every generated page.
const { existsSync } = await import('node:fs')
const htmlFiles = (await Array.fromAsync(glob('**/*.html', { cwd: 'dist' }))).filter(file => !['404.html', 'offline.html'].includes(file))
const broken = []
for (const file of htmlFiles) {
  const html = await readFile(`dist/${file}`, 'utf8')
  const body = html.slice(html.indexOf('<body'))
  // Exactly one top-level heading per page.
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length
  assert.equal(h1, 1, `${file} has exactly one <h1> (found ${h1})`)
  assert(/<html[^>]*\slang="en-US"/.test(html), `${file} declares a language`)
  assert(html.includes('rel="canonical"'), `${file} has a canonical URL`)
  assert(html.includes('rel="manifest"'), `${file} links the manifest`)
  // Images need alt text (decorative images use alt="").
  for (const img of body.match(/<img\b[^>]*>/g) ?? []) {
    assert(/\salt=/.test(img), `${file} image without alt: ${img.slice(0, 80)}`)
  }
  // No unsafe rendering of contributor HTML.
  for (const card of body.match(/<article class="(?:device-card|module-row)[\s\S]*?<\/article>/g) ?? []) {
    assert(!/<script|\son[a-z]+=|javascript:/i.test(card), `${file} card contains unsafe markup`)
  }
  // Internal links resolve to a generated page or public asset.
  for (const match of body.matchAll(/href="(\/[^"#?]*)/g)) {
    const path = decodeURIComponent(match[1])
    if (path.startsWith('//')) continue
    const candidates = path.endsWith('/')
      ? [`dist${path}index.html`]
      : [`dist${path}`, `dist${path}.html`, `dist${path}/index.html`]
    if (!candidates.some(candidate => existsSync(candidate))) broken.push(`${file} -> ${path}`)
  }
}
assert.deepEqual([...new Set(broken)], [], 'no broken internal links')
assert(existsSync('dist/robots.txt') && existsSync('dist/sitemap.xml'), 'robots.txt and sitemap.xml are generated')
assert(existsSync('dist/llms.txt') && existsSync('dist/llms-full.txt'), 'llms.txt and llms-full.txt are generated')
console.log(`Home preloads, server-rendered explorers, offline precache, and static HTML checks passed (${htmlFiles.length} pages).`)
