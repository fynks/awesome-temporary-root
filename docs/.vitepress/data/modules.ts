import { createMarkdownRenderer, type ContentData } from 'vitepress'
import { parseTable, plain, rowId, sanitize, section } from './markdown-table.ts'
import type { ModuleEntry } from '../theme/filters.ts'

/** One table per kind; `Not recommended` has no category column. */
const TABLES: readonly { heading: string; kind: string; columns: number }[] = [
  { heading: 'Module list', kind: 'Module', columns: 4 },
  { heading: 'App list', kind: 'App', columns: 4 },
  { heading: 'Not recommended', kind: 'Not recommended', columns: 3 },
]

const file = 'docs/modules/index.md'

/** Module and app index for the explorer, built from the tables in `file`. */
export const indexModules = async ([{ src: text = '' }]: Pick<ContentData, 'src'>[]): Promise<ModuleEntry[]> => {
  const md = await createMarkdownRenderer('docs')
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
}
