import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'

export interface DeviceEntry {
  brand: string
  page: string
  name: string
  status: string
  columns: { label: string; html: string }[]
  search: string
}
declare const data: DeviceEntry[]
export { data }

export default {
  watch: '../../devices/*.md',
  async load(files: string[]): Promise<DeviceEntry[]> {
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const entries: DeviceEntry[] = []
    for (const file of files.sort()) {
      if (basename(file) === 'index.md') continue
      const text = await readFile(file, 'utf8')
      const brand = text.match(/^# (.+)$/m)?.[1] ?? basename(file, '.md')
      const section = text.split('## Supported builds')[1]?.split(/^## /m)[0]
      if (!section) throw new Error(`Missing Supported builds table: ${file}`)
      const lines = section.trimStart().split('\n\n')[0].split('\n').filter(line => line.startsWith('|'))
      const cells = (line: string) => line.slice(1, -1).split(/(?<!\\)\|/).map(s => s.trim())
      const headers = cells(lines[0])
      for (const line of lines.slice(2)) {
        const parts = cells(line)
        if (parts.length !== headers.length) throw new Error(`Unexpected device table row in ${file}: ${line}`)
        const statuses = [...parts[0].matchAll(/<kbd>(.*?)<\/kbd>/g)].map(m => m[1])
        const name = parts[0].split(/<br\s*\/?\s*>/i)[0].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        entries.push({ brand, page: `/devices/${basename(file, '.md')}`, name, status: statuses.join(' · ') || 'Unknown', columns: [...(basename(file) === 'pixel.md' && !parts.join(' ').includes('Loader:') && !parts.join(' ').includes('NebuSec PoC') ? [{ label: 'Loader', html: '<a href="https://github.com/alex193a/Root-My-Pixel">Root My Pixel</a> (see brand notes for requirements)' }] : []), ...parts.slice(1).map((part, i) => ({ label: headers[i + 1], html: md.renderInline(part) })), ...(parts[0].includes('[Source]') ? [{ label: 'Evidence', html: md.renderInline(parts[0].match(/\[Source\]\([^)]+\)/)?.[0] ?? '') }] : [])], search: `${brand} ${parts.join(' ')} ${basename(file, '.md')} ${basename(file) === 'pixel.md' && !parts.join(' ').includes('Loader:') && !parts.join(' ').includes('NebuSec PoC') ? 'Root My Pixel' : ''}`.toLowerCase() })
      }
      const profileSection = text.split('### Upstream kernel profiles')[1]?.split(/^## /m)[0]
      if (profileSection) {
        const rows = profileSection.split('\n').filter(line => line.startsWith('|')).slice(2)
        for (const row of rows) {
          const parts = row.slice(1, -1).split(/(?<!\\)\|/).map(s => s.trim())
          if (parts.length !== 2) throw new Error(`Unexpected profile row in ${file}: ${row}`)
          entries.push({ brand, page: `/devices/${basename(file, '.md')}`, name: parts[0], status: 'Upstream profile', columns: [{ label: 'Kernel / loader', html: md.renderInline(`${parts[1]}<br>GhostLock App profile; no hardware run recorded.`) }], search: `${brand} ${parts.join(' ')} GhostLock App upstream profile`.toLowerCase() })
        }
      }
    }
    return entries
  },
}
