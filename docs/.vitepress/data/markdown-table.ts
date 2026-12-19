/**
 * Markdown table parsing and inline-HTML helpers for the build-time loaders.
 *
 * The device and module indexes are generated from the Markdown tables in
 * `docs/devices/*.md` and `docs/modules/index.md` (the single source of truth).
 * Rows split on unescaped pipes (GFM escapes any pipe as `\|`), the column
 * count is validated so a malformed row fails the build instead of being
 * silently dropped, and rendered inline HTML is sanitized before it reaches
 * `v-html`.
 *
 * Every export is pure, so unused helpers tree-shake out of the client bundle.
 */

export interface TableRow {
  cells: string[]
  /** 1-based line number within the source file. */
  line: number
}

export interface Table {
  headers: string[]
  rows: TableRow[]
}

export interface Section {
  lines: string[]
  /** 1-based line number of the section marker within the source file. */
  startLine: number
}

/**
 * Split one table row into trimmed cells, honouring `\|`.
 *
 * One pass, so an escaped pipe is never mistaken for a real delimiter and no
 * placeholder character is needed.
 */
export const splitRow = (line: string): string[] => {
  const text = line.trim()
  const cells: string[] = []
  let cell = ''
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === '\\' && text[index + 1] === '|') {
      cell += '|'
      index++
    } else if (char === '|') {
      cells.push(cell.trim())
      cell = ''
    } else {
      cell += char
    }
  }
  cells.push(cell.trim())
  // A leading and trailing pipe only delimit the row; both cells are empty.
  return cells.filter((value, index) => value !== '' || (index > 0 && index < cells.length - 1))
}

const SEPARATOR = /^:?-{3,}:?$/

/**
 * Parse the first contiguous Markdown table in `lines`, so a later table or
 * heading can never be folded into it. `startLine` is the 1-based line number
 * of `lines[0]` in the source file.
 */
export function parseTable(lines: string[], file: string, startLine = 1, columns?: number): Table {
  const numbered = lines
    .map((line, index) => ({ line, number: startLine + index }))
    .filter(({ line }) => line.trim().startsWith('|'))
  if (numbered.length < 2) throw new Error(`Missing Markdown table in ${file}`)
  // A table is contiguous: stop before a row separated by prose or a heading.
  const first = numbered[0].number
  const end = numbered.findIndex(({ number }, index) => number !== first + index)
  const table = end === -1 ? numbered : numbered.slice(0, end)
  const headers = splitRow(table[0].line)
  const divider = splitRow(table[1].line)
  const fail = (number: number, message: string): never => {
    throw new Error(`${message} in ${file} at line ${number}`)
  }
  if (divider.length !== headers.length || !divider.every(cell => SEPARATOR.test(cell))) {
    fail(table[1].number, `Invalid table separator: ${table[1].line}`)
  }
  if (columns !== undefined && headers.length !== columns) {
    fail(table[0].number, `Expected ${columns} columns, got ${headers.length}: ${headers.join(' | ')}`)
  }
  return {
    headers,
    rows: table.slice(2).map(({ line, number }) => {
      const cells = splitRow(line)
      if (cells.length !== headers.length) {
        fail(number, `Expected ${headers.length} cells, got ${cells.length}: ${line}`)
      }
      return { cells, line: number }
    }),
  }
}

const escapePattern = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Slice a `##`/`###` section: from `marker` to the next `## ` heading.
 *
 * The marker must own its line, so a heading quoted in prose or inside a code
 * fence cannot shift every line number that follows.
 */
export function section(text: string, marker: string): Section | null {
  const heading = new RegExp(`^${escapePattern(marker)}[ \\t]*$`, 'm').exec(text)
  if (!heading) return null
  const rest = text.slice(heading.index + heading[0].length)
  const end = rest.search(/^## /m)
  return {
    lines: (end === -1 ? rest : rest.slice(0, end)).split('\n'),
    startLine: text.slice(0, heading.index).split('\n').length + 1,
  }
}

const ELEMENT = new RegExp(
  '<(script|style|iframe|object|embed|form|base|link|meta|title|noscript)\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>'
  + '|<\\/?(script|style|iframe|object|embed|form|base|link|meta|title|noscript)\\b[^>]*>',
  'gi',
)

/** `#`, `/`, `./`, `../`, `http(s):` and `mailto:` targets are safe. */
const safeUrl = (value: string): boolean =>
  /^(?:#|\/|\.{1,2}\/|https?:|mailto:)/i.test(value.trim().replace(/^["']|["']$/g, '').trim())

/**
 * Sanitize rendered inline HTML for safe `v-html` use: no script-like
 * elements, event handlers or non-http(s) URLs. Content is maintainer-authored
 * Markdown, so this is defence in depth.
 */
export const sanitize = (html: string): string =>
  html
    .replace(ELEMENT, '')
    .replace(/\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src|xlink:href)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, (match: string, attribute: string, value: string) =>
      safeUrl(value) ? match : ` ${attribute}="#"`)

/** Strip HTML tags and Markdown syntax, leaving plain text. */
export const plain = (input: string): string =>
  input
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** First external (http/https) URL in a Markdown/HTML fragment, if any. */
export const firstUrl = (fragment: string): string | null =>
  fragment.match(/https?:\/\/[^\s)"'\]]+/)?.[0].replace(/[.,;:]$/, '') ?? null

/** Stable, URL-safe identifier for a table row. */
export const rowId = (...parts: string[]): string =>
  parts.join(' ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'entry'
