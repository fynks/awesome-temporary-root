import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { parseMarkdownTable, rowId, sanitizeInlineHtml, sectionLines, stripToText } from './markdown-table.ts'

export interface ModuleEntry {
  /** Stable identifier (never an array index). */
  id: string
  name: string
  category: string
  status: string
  notes: string
  kind: string
  search: string
}
declare const data: ModuleEntry[]
export { data }

const SECTIONS: [string, string, number][] = [
  ['Module list', 'Module', 4],
  ['App list', 'App', 4],
  ['Not recommended', 'Not recommended', 3],
]

export default {
  watch: '../../modules/index.md',
  async load(files: string[]): Promise<ModuleEntry[]> {
    const file = files[0]
    const text = await readFile(file, 'utf8')
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const entries: ModuleEntry[] = []
    const seen = new Set<string>()
    for (const [heading, kind, columns] of SECTIONS) {
      const section = sectionLines(text, heading)
      if (!section) throw new Error(`Missing ${heading} in ${file}`)
      const { rows } = parseMarkdownTable(section.lines, file, section.startLine, columns)
      for (const { cells, line } of rows) {
        const [name, category, status, notes] = kind === 'Not recommended'
          ? [cells[0], 'Not recommended', cells[1], cells[2]]
          : cells
        const id = rowId(kind, stripToText(name), String(line))
        if (seen.has(id)) throw new Error(`Duplicate module entry id ${id} in ${file} at line ${line}`)
        seen.add(id)
        entries.push({
          id,
          name: sanitizeInlineHtml(md.renderInline(name)),
          category,
          status,
          notes: sanitizeInlineHtml(md.renderInline(notes)),
          kind,
          search: `${stripToText(cells.join(' '))} ${kind}`.toLowerCase(),
        })
      }
    }
    return entries
  },
}
