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
 * and bare URLs alike — the finder links it from the card's spec list instead
 * of leaving readers to excavate it from the build prose.
 */
const loaderUrlOf = (cells: string[]): string => firstUrl(loaderSegmentOf(cells)) ?? ''

/** What follows the loader reference inside a `Loader:` clause: the caveat, if any. */
const caveatOf = (restRaw: string): string => {
  let rest = restRaw.trim()
  const link = rest.match(/^\[[^\]]*\]\([^)]*\)/)
  if (link) rest = rest.slice(link[0].length).trim()
  else if (/^https?:\/\/\S+/.test(rest)) rest = rest.replace(/^https?:\/\/\S+/, '').trim()
  else {
    const cut = rest.search(/[;(]/)
    rest = cut === -1 ? '' : rest.slice(cut).trim()
  }
  if (!rest) return ''
  if (rest.startsWith(';')) return rest.slice(1).trim()
  if (rest.startsWith('(') && rest.endsWith(')')) return rest.slice(1, -1).trim()
  return rest
}

const LOADER_MARKER = /(?:^|\s)(?:Loader|Guide):\s*/i

/**
 * A cell with its `Loader:` clause removed. The clause's loader name and link
 * are shown once, in the card's spec list; repeating them in every build
 * field made the loader appear twice on the card. Caveats that shared the
 * clause (`; exact-match profile only`, a parenthetical, a version) are kept
 * as their own note so no build-specific warning is lost.
 */
const withoutLoaderClause = (cell: string): string => cell
  .split(/<br\s*\/?>/i)
  .map(segment => {
    const marker = LOADER_MARKER.exec(segment)
    if (!marker) return segment
    const caveat = caveatOf(segment.slice(marker.index + marker[0].length))
    const prefix = segment.slice(0, marker.index).trim()
    return [prefix, caveat].filter(Boolean).join(' ')
  })
  .filter(segment => segment.trim())
  .join('<br>')

const MARKDOWN_LINK = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g

/**
 * Loader name → canonical URL, from the links the device pages themselves
 * already carry. Many rows name a loader without linking it (`ghostlock-oneplus`,
 * `Shark-Moto`, `Root My Galaxy`); the same projects are linked from prose and
 * other rows, and those curated links are the safe source — never a guessed
 * repository. A name linked to more than one URL (same-named forks) is dropped
 * instead of guessed.
 */
const loaderLinkMap = (pages: Pick<ContentData, 'src'>[]): Map<string, string> => {
  const links = new Map<string, string>()
  const ambiguous = new Set<string>()
  for (const { src = '' } of pages) {
    for (const match of src.matchAll(MARKDOWN_LINK)) {
      const key = plain(match[1]).toLowerCase().replace(/\s+/g, ' ').trim()
      const url = match[2].split('#')[0]
      if (key.length < 3 || ambiguous.has(key)) continue
      const previous = links.get(key)
      if (previous && previous !== url) {
        links.delete(key)
        ambiguous.add(key)
      } else {
        links.set(key, url)
      }
    }
  }
  return links
}

/**
 * Resolve a loader named without a link: exact name first, then the longest
 * linked name it starts with ("Chillet's Laboratory 6.1.172…" → Chillet's
 * Laboratory, "1Root-S26 ships…" → 1Root-S26). Longest wins so a specific
 * project ("Root My Galaxy Ultra") is never shadowed by its shorter namesake.
 */
const resolveLoaderUrl = (loaderText: string, links: Map<string, string>): string => {
  const name = loaderText.split(/[;(]/)[0]?.trim().toLowerCase().replace(/\s+/g, ' ') ?? ''
  if (!name) return ''
  const exact = links.get(name)
  if (exact) return exact
  let bestUrl = ''
  let bestLength = 0
  for (const [key, url] of links) {
    if (name.startsWith(`${key} `) && key.length > bestLength) {
      bestLength = key.length
      bestUrl = url
    }
  }
  return bestUrl
}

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
  const loaderLinks = loaderLinkMap(pages)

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
        // The loader itself is not repeated as a column: the spec list shows
        // it once, and any caveat that shared its clause stays in the field.
        columns: [
          ...cells.slice(1).map((cell, index) => ({ label: headers[index + 1], html: render(withoutLoaderClause(cell)) })),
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
      columns: [{ label: 'Kernel / loader', html: render(`${withoutLoaderClause(cells[1])}<br>No hardware run recorded.`) }],
      line,
    }))

    for (const row of [...builds, ...profiles]) {
      if (!row.name) throw new Error(`Empty device name in ${file} at line ${row.line}`)
      const loaderText = loaderOf(row.cells)
      const loader = loaderText || (row.profile ? PROFILE_LOADER : row.pixel ? PIXEL_NAME : '')
      // Rows that name LSPrivilege as their loader link the same upstream list;
      // other unlinked names resolve through the pages' own curated links.
      const loaderUrl = loaderUrlOf(row.cells)
        || (row.profile || loaderText.startsWith('LSPrivilege') ? PROFILE_LOADER_URL : row.pixel ? PIXEL_LOADER_URL : '')
        || resolveLoaderUrl(loaderText, loaderLinks)
      entries.push({
        id: rowId(page, brand, row.name, ...(row.profile ? ['profile'] : []), String(row.line)),
        brand,
        page,
        name: row.name,
        kind: row.profile ? 'profile' : kindOf(row.statuses),
        statuses: row.statuses,
        status: row.statuses.join(' · '),
        kernel: kernelOf(row.cells),
        loader,
        loaderUrl,
        columns: row.columns,
      })
    }
  }
  return entries
}
