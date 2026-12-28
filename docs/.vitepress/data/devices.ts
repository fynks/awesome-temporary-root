import { basename } from 'node:path'
import { createMarkdownRenderer, type ContentData } from 'vitepress'
import { firstUrl, parseTable, plain, rowId, sanitize, section, splitRow, type TableRow } from './markdown-table.ts'
import { isDeviceStatus, KINDS, STATUS_LABELS, type DeviceColumn, type DeviceEntry, type DeviceKind, type DeviceStatus } from '../theme/filters.ts'

/**
 * Device index for the explorer, built from the Markdown tables in
 * `docs/devices/*.md`. Status labels come from `STATUS_LABELS`; every label is
 * validated here, so a typo in the Markdown fails the build instead of
 * silently shipping an unstyled row.
 *
 * Kept apart from `devices.data.ts` because `createContentLoader` only runs
 * inside a VitePress process, while the tests import this directly.
 */

const kindOf = (statuses: DeviceStatus[]): DeviceKind =>
  KINDS.find(kind => statuses.some(status => STATUS_LABELS[status] === kind)) ?? 'hardware'

const KBD = /<kbd>(.*?)<\/kbd>/g
const BACKTICK = /`([^`]+)`/g
/**
 * A `Loader:`/`Guide:` line. Rows run on one line, so the marker usually sits
 * behind a `<br>` rather than at a line start — anchoring to `^` alone left
 * most rows with no loader at all.
 */
const LOADER = /(?:^|<br\s*\/?>)\s*(?:Loader|Guide):\s*(.+)$/im

/** Rows without a `Loader:` line are the documented Root My Pixel build. */
const PIXEL_LOADER_URL = 'https://github.com/alex193a/Root-My-Pixel'
const PIXEL_LOADER = `<a href="${PIXEL_LOADER_URL}">Root My Pixel</a> (see brand notes for requirements)`
const PIXEL_NAME = 'Root My Pixel'

/** Profiles always come from the LSPrivilege (formerly GhostLock App) kernel list. */
const PROFILE_LOADER = 'LSPrivilege'
const PROFILE_LOADER_URL = 'https://github.com/LSPosed/LSPrivilege'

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
  line: number
}

/** The first backtick span that looks like a kernel release. */
const kernelOf = (cells: string[]): string =>
  [...cells.join(' ').matchAll(BACKTICK)].map(match => match[1])
    .find(value => /^\d+\.\d+|android|gki/i.test(value)) ?? ''

/** The row's first `Loader:` / `Guide:` line, up to any following `<br>` note. */
const loaderSegmentOf = (cells: string[]): string =>
  cells.map(cell => cell.match(LOADER)?.[1]).find(Boolean)?.split(/<br\s*\/?>/i)[0] ?? ''

const loaderOf = (cells: string[]): string => plain(loaderSegmentOf(cells))

/**
 * The loader's own link: the first external URL in its `Loader:` segment.
 * The segment is Markdown source, so this catches `[Name](https://…)` links
 * and bare URLs alike — the finder surfaces it as a button instead of leaving
 * readers to excavate it from the build prose.
 */
const loaderUrlOf = (cells: string[]): string => firstUrl(loaderSegmentOf(cells)) ?? ''

/** The status labels a row declares; any unknown label fails the build. */
const statusesOf = (cell: string, file: string, line: number): DeviceStatus[] => {
  const labels = [...cell.matchAll(KBD)].map(match => match[1].trim())
  const statuses = labels.filter(isDeviceStatus)
  const unknown = labels.filter(label => !isDeviceStatus(label))
  if (unknown.length) throw new Error(`Unknown status ${unknown.join(', ')} in ${file} at line ${line}`)
  return statuses.length ? statuses : ['Unknown']
}

export const indexDevices = async (pages: Pick<ContentData, 'url' | 'src'>[]): Promise<DeviceEntry[]> => {
  // Inside a build this returns the renderer VitePress already created.
  const md = await createMarkdownRenderer('docs')
  const render = (markdown: string): string => sanitize(md.renderInline(markdown))
  const entries: DeviceEntry[] = []

  for (const { url: page, src: text = '' } of pages) {
    // Skip the index page here, not with a `!` glob: the dev watcher ORs its
    // patterns, so a negated one would match every file.
    if (page.endsWith('/')) continue
    const file = `docs${page}.md`
    const brand = text.match(/^# (.+)$/m)?.[1] ?? basename(page)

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
    const isPixelPage = page === '/devices/pixel'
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
        line,
      }
    })

    const profiles: RawRow[] = rows(PROFILES).map(({ cells, line }) => ({
      profile: true,
      pixel: false,
      name: plain(cells[0]),
      statuses: ['Upstream profile'],
      cells,
      columns: [{ label: 'Kernel / loader', html: render(`${cells[1]}<br>LSPrivilege profile; no hardware run recorded.`) }],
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
        // Rows that name LSPrivilege as their loader link the same upstream list.
        loaderUrl: loaderUrlOf(row.cells) || (row.profile || loaderOf(row.cells).startsWith('LSPrivilege') ? PROFILE_LOADER_URL : row.pixel ? PIXEL_LOADER_URL : ''),
        columns: row.columns,
      })
    }
  }
  return entries
}
