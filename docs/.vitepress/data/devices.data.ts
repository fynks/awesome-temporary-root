import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { firstUrl, parseTable, plain, rowId, sanitize, section, splitRow, type TableRow } from './markdown-table.ts'
import { isDeviceStatus, KINDS, STATUS_LABELS, type DeviceColumn, type DeviceEntry, type DeviceKind, type DeviceStatus } from '../theme/filters.ts'

/**
 * Device index for the explorer, built from the Markdown tables in
 * `docs/devices/*.md`. Status labels come from `STATUS_LABELS`; every label is
 * validated here, so a typo in the Markdown fails the build instead of
 * silently shipping an unstyled row.
 */

declare const data: DeviceEntry[]
export { data }

const kindOf = (statuses: DeviceStatus[]): DeviceKind =>
  KINDS.find(kind => statuses.some(status => STATUS_LABELS[status] === kind)) ?? 'hardware'

const KBD = /<kbd>(.*?)<\/kbd>/g
const BACKTICK = /`([^`]+)`/g
const LOADER = /^(?:Loader|Guide):\s*(.+)$/m

/** Rows without a `Loader:` line are the documented Root My Pixel build. */
const PIXEL_LOADER = '<a href="https://github.com/alex193a/Root-My-Pixel">Root My Pixel</a> (see brand notes for requirements)'
const PIXEL_NAME = 'Root My Pixel'

/** Profiles always come from the GhostLock App's upstream kernel list. */
const PROFILE_LOADER = 'GhostLock App'

/** The two tables every device page carries. */
const BUILDS = { heading: '## Supported builds', columns: 3 }
const PROFILES = { heading: '### Upstream kernel profiles', columns: 2 }

/** A table row before it gains the brand, page and id of its file. */
interface RawRow {
  profile: boolean
  /** Pixel rows default to the documented Pixel loader. */
  pixel: boolean
  name: string
  statuses: DeviceStatus[]
  cells: string[]
  columns: DeviceColumn[]
  sourceUrl: string | null
  line: number
}

/** The first backtick span that looks like a kernel release. */
const kernelOf = (cells: string[]): string =>
  [...cells.join(' ').matchAll(BACKTICK)].map(match => match[1])
    .find(value => /^\d+\.\d+|android|gki/i.test(value)) ?? ''

/** The row's first `Loader:` / `Guide:` line, as plain text. */
const loaderOf = (cells: string[]): string =>
  plain(cells.map(cell => cell.match(LOADER)?.[1]).find(Boolean) ?? '')

/** The status labels a row declares; any unknown label fails the build. */
const statusesOf = (cell: string, file: string, line: number): DeviceStatus[] => {
  const labels = [...cell.matchAll(KBD)].map(match => match[1].trim())
  const statuses = labels.filter(isDeviceStatus)
  const unknown = labels.filter(label => !isDeviceStatus(label))
  if (unknown.length) throw new Error(`Unknown status ${unknown.join(', ')} in ${file} at line ${line}`)
  return statuses.length ? statuses : ['Unknown']
}

export default {
  watch: '../../devices/*.md',
  async load(files: string[]): Promise<DeviceEntry[]> {
    const md = await createMarkdownRenderer(resolve(process.cwd(), 'docs'))
    const render = (markdown: string): string => sanitize(md.renderInline(markdown))
    const entries: DeviceEntry[] = []

    // Read every brand page at once: the parse below is pure, so the only
    // serial cost was the file I/O.
    const pages = await Promise.all(
      files.sort().filter(path => !path.endsWith('/index.md'))
        .map(async file => ({ file, text: await readFile(file, 'utf8') })),
    )

    for (const { file, text } of pages) {
      const brand = text.match(/^# (.+)$/m)?.[1] ?? basename(file, '.md')
      const page = `/devices/${basename(file, '.md')}`

          /** Rows of `spec`'s table; a `###` subsection starts the next table. */
      const rows = (spec: typeof BUILDS): TableRow[] => {
        const found = section(text, spec.heading)
        if (!found) return []
        const subsection = found.lines.findIndex(line => line.startsWith('### '))
        return parseTable(subsection === -1 ? found.lines : found.lines.slice(0, subsection), file, found.startLine, spec.columns).rows
      }

      const buildsSection = section(text, BUILDS.heading)
      if (!buildsSection) throw new Error(`Missing Supported builds table in ${file}`)
      const headers = splitRow(buildsSection.lines.find(line => line.trim().startsWith('|')) ?? '')
      const isPixelPage = basename(file) === 'pixel.md'
      const builds: RawRow[] = rows(BUILDS).map(({ cells, line }) => {
        // Pixel rows without an explicit loader use the documented Pixel loader.
        const pixel = isPixelPage && !cells.join(' ').match(/Loader:|NebuSec PoC/)
        const evidence = cells[0].match(/\[Source\]\([^)]+\)/)?.[0]
        return {
          profile: false,
          pixel,
          name: plain(cells[0].split(/<br\s*\/?>/i)[0]),
          statuses: statusesOf(cells[0], file, line),
          cells,
          columns: [
            ...(pixel ? [{ label: 'Loader', html: PIXEL_LOADER }] : []),
            ...cells.slice(1).map((cell, index) => ({ label: headers[index + 1], html: render(cell) })),
            ...(evidence ? [{ label: 'Evidence', html: render(evidence) }] : []),
          ],
          sourceUrl: firstUrl(cells.join(' ')),
          line,
        }
      })

      const profileSource = firstUrl(section(text, PROFILES.heading)?.lines.filter(line => !line.startsWith('|')).join(' ') ?? '')
      const profiles: RawRow[] = rows(PROFILES).map(({ cells, line }) => ({
        profile: true,
        pixel: false,
        name: plain(cells[0]),
        statuses: ['Upstream profile'],
        cells,
        columns: [{ label: 'Kernel / loader', html: render(`${cells[1]}<br>GhostLock App profile; no hardware run recorded.`) }],
        sourceUrl: firstUrl(cells.join(' ')) ?? profileSource,
        line,
      }))

      for (const row of [...builds, ...profiles]) {
        if (!row.name) throw new Error(`Empty device name in ${file} at line ${row.line}`)
        entries.push({
          id: rowId(page, brand, row.name, ...(row.profile ? ['profile'] : []), String(row.line)),
          brand,
          page,
          name: row.name,
          kind: row.profile ? 'profile' : kindOf(row.statuses),
          statuses: row.statuses,
          status: row.statuses.join(' · '),
          kernel: kernelOf(row.cells),
          loader: loaderOf(row.cells) || (row.profile ? PROFILE_LOADER : row.pixel ? PIXEL_NAME : ''),
          sourceUrl: row.sourceUrl,
          columns: row.columns,
        })
      }
    }
    return entries
  },
}
