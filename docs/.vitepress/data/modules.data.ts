import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'

export interface ModuleEntry { name: string; category: string; status: string; notes: string; kind: string; search: string }
declare const data: ModuleEntry[]
export { data }

export default {
  watch: '../../modules/index.md',
  async load(files: string[]): Promise<ModuleEntry[]> {
    const text = await readFile(files[0], 'utf8')
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const entries: ModuleEntry[] = []
    for (const [heading, kind] of [['Module list', 'Module'], ['App list', 'App'], ['Not recommended', 'Not recommended']]) {
      const section = text.split(`## ${heading}`)[1]?.split(/^## /m)[0]
      if (!section) throw new Error(`Missing ${heading}`)
      const rows = section.split('\n').filter(line => line.startsWith('|')).slice(2)
      for (const row of rows) {
        const parts = row.slice(1, -1).split(/(?<!\\)\|/).map(s => s.trim())
        if (parts.length !== (kind === 'Not recommended' ? 3 : 4)) throw new Error(`Unexpected module row: ${row}`)
        const [name, category, status, notes] = kind === 'Not recommended' ? [parts[0], 'Not recommended', parts[1], parts[2]] : parts
        entries.push({ name: md.renderInline(name), category, status, notes: md.renderInline(notes), kind, search: `${parts.join(' ')} ${kind}`.toLowerCase() })
      }
    }
    return entries
  },
}
