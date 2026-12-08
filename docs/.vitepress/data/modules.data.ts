import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { parseTable, plain, rowId, sanitize, section } from './markdown-table.ts'
import type { ModuleEntry } from '../theme/filters.ts'

declare const data: ModuleEntry[]
export { data }

/** One table per kind; `Not recommended` has no category column. */
const TABLES: readonly { heading: string; kind: string; columns: number }[] = [
  { heading: 'Module list', kind: 'Module', columns: 4 },
  { heading: 'App list', kind: 'App', columns: 4 },
  { heading: 'Not recommended', kind: 'Not recommended', columns: 3 },
]

export default {
  watch: '../../modules/index.md',
  async load(files: string[]): Promise<ModuleEntry[]> {
    const file = files[0]
    const text = await readFile(file, 'utf8')
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const render = (markdown: string): string => sanitize(md.renderInline(markdown))
    return TABLES.flatMap(({ heading, kind, columns }) => {
      const found = section(text, `## ${heading}`)
      if (!found) throw new Error(`Missing ${heading} in ${file}`)
      return parseTable(found.lines, file, found.startLine, columns).rows.map(({ cells, line }) => {
        const [name, category, status, notes] = kind === 'Not recommended'
          ? [cells[0], kind, cells[1], cells[2]]
          : cells
        return {
          id: rowId(kind, plain(name), String(line)),
          name: render(name),
          category,
          status,
          notes: render(notes),
          kind,
          search: plain(cells.join(' ')).toLowerCase(),
        }
      })
    })
  },
}
