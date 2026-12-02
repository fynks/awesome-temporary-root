import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import {
  extractFirstUrl,
  extractStatuses,
  parseMarkdownTable,
  rowId,
  sanitizeInlineHtml,
  sectionLines,
  stripToText,
  subsectionLines,
} from './markdown-table.ts'

export interface DeviceColumn {
  label: string
  html: string
}

export interface DeviceEntry {
  /** Stable identifier (never an array index). */
  id: string
  brand: string
  page: string
  name: string
  status: string
  statuses: string[]
  /** Plain-text model / codename column, when present. */
  model: string
  /** First kernel-looking backtick span, when present. */
  kernel: string
  /** Loader text after `Loader:` / `Guide:`, when present. */
  loader: string
  /** First external source URL in the row, when present. */
  sourceUrl: string | null
  columns: DeviceColumn[]
}
declare const data: DeviceEntry[]
export { data }

function extractKernel(cells: string[]): string {
  for (const cell of cells) {
    for (const match of cell.matchAll(/`([^`]+)`/g)) {
      const value = match[1]
      if (/^\d+\.\d+/.test(value) || /android|gki|qgki/i.test(value)) return value
    }
  }
  return ''
}

function extractLoader(cells: string[]): string {
  for (const cell of cells) {
    const match = cell.match(/^(?:Loader|Guide):\s*(.+)$/m)
    if (match) return stripToText(match[1])
  }
  return ''
}

export default {
  watch: '../../devices/*.md',
  async load(files: string[]): Promise<DeviceEntry[]> {
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const entries: DeviceEntry[] = []
    const seen = new Set<string>()
    for (const file of files.sort()) {
      if (basename(file) === 'index.md') continue
      const text = await readFile(file, 'utf8')
      const brand = text.match(/^# (.+)$/m)?.[1] ?? basename(file, '.md')
      const page = `/devices/${basename(file, '.md')}`
      const section = sectionLines(text, 'Supported builds')
      if (!section) throw new Error(`Missing Supported builds table: ${file}`)
      // The Supported builds section may contain a `### Upstream kernel
      // profiles` subsection; the main table ends at the first `### ` heading.
      const mainLines = section.lines.slice(0, section.lines.findIndex(line => line.startsWith('### ')) === -1 ? undefined : section.lines.findIndex(line => line.startsWith('### ')))
      const { headers, rows } = parseMarkdownTable(mainLines, file, section.startLine)
      if (headers.length < 2) {
        throw new Error(`Device table in ${file} needs at least 2 columns, got ${headers.length}`)
      }
      for (const { cells, line } of rows) {
        const statuses = extractStatuses(cells[0])
        const name = stripToText(cells[0].split(/<br\s*\/?\s*>/i)[0])
        if (!name) throw new Error(`Empty device name in ${file} at line ${line}`)
        const id = rowId(page, brand, name, String(line))
        if (seen.has(id)) throw new Error(`Duplicate device entry id ${id} in ${file} at line ${line}`)
        seen.add(id)
        const columns: DeviceColumn[] = []
        // Pixel rows without an explicit loader use Root My Pixel (documented
        // on the Pixel page); keep that mapping explicit and searchable.
        if (basename(file) === 'pixel.md' && !cells.join(' ').includes('Loader:') && !cells.join(' ').includes('NebuSec PoC')) {
          columns.push({ label: 'Loader', html: '<a href="https://github.com/alex193a/Root-My-Pixel">Root My Pixel</a> (see brand notes for requirements)' })
        }
        cells.slice(1).forEach((cell, i) => {
          columns.push({ label: headers[i + 1], html: sanitizeInlineHtml(md.renderInline(cell)) })
        })
        if (cells[0].includes('[Source]')) {
          const source = cells[0].match(/\[Source\]\([^)]+\)/)?.[0] ?? ''
          columns.push({ label: 'Evidence', html: sanitizeInlineHtml(md.renderInline(source)) })
        }
        const pixelLoader = basename(file) === 'pixel.md' && !cells.join(' ').includes('Loader:') && !cells.join(' ').includes('NebuSec PoC') ? 'Root My Pixel' : ''
        const loader = extractLoader(cells) || pixelLoader
        entries.push({
          id,
          brand,
          page,
          name,
          status: statuses.join(' · ') || 'Unknown',
          statuses: statuses.length ? statuses : ['Unknown'],
          model: stripToText(cells[1] ?? ''),
          kernel: extractKernel(cells),
          loader,
          sourceUrl: extractFirstUrl(cells.join(' ')),
          columns,
        })
      }
      const profileSection = subsectionLines(text, 'Upstream kernel profiles')
      if (profileSection) {
        const { rows: profileRows } = parseMarkdownTable(profileSection.lines, file, profileSection.startLine, 2)
        const profileSource = extractFirstUrl(profileSection.lines.filter(line => !line.startsWith('|')).join(' '))
        for (const { cells, line } of profileRows) {
          const name = stripToText(cells[0])
          if (!name) throw new Error(`Empty profile name in ${file} at line ${line}`)
          const id = rowId(page, brand, name, 'profile', String(line))
          if (seen.has(id)) throw new Error(`Duplicate device entry id ${id} in ${file} at line ${line}`)
          seen.add(id)
            entries.push({
            id,
            brand,
            page,
            name,
            status: 'Upstream profile',
            statuses: ['Upstream profile'],
            model: '',
            kernel: extractKernel(cells),
            loader: 'GhostLock App',
            sourceUrl: extractFirstUrl(cells.join(' ')) ?? profileSource,
            columns: [{ label: 'Kernel / loader', html: sanitizeInlineHtml(md.renderInline(`${cells[1]}<br>GhostLock App profile; no hardware run recorded.`)) }],
          })
        }
      }
    }
    return entries
  },
}
