/**
 * Robust Markdown table parsing for the build-time data loaders.
 *
 * The device and module indexes are generated from the Markdown tables in
 * `docs/devices/*.md` and `docs/modules/index.md` (the single source of
 * truth). This module replaces naive `split('|')` parsing with a small,
 * dependency-free parser that:
 *
 * - respects escaped pipes (`\|`) and pipes inside inline code spans,
 * - validates the header separator row and the expected column count,
 * - reports the file and line number when a row is malformed instead of
 *   silently dropping data,
 * - sanitizes rendered inline HTML before it reaches `v-html`.
 */

export interface TableRow {
  cells: string[]
  /** 1-based line number within the source file. */
  line: number
  raw: string
}

export interface ParsedTable {
  headers: string[]
  rows: TableRow[]
}

/** Split one Markdown table row into cells, honouring `\|` and code spans. */
export function splitTableRow(line: string): string[] {
  const trimmed = line.trim()
  const body = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed
  const cells: string[] = []
  let current = ''
  let inCode = false
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === '`') {
      inCode = !inCode
      current += ch
      continue
    }
    if (ch === '\\' && body[i + 1] === '|') {
      current += '|'
      i++
      continue
    }
    if (ch === '|' && !inCode) {
      cells.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }
  // Drop the empty trailing cell produced by a closing pipe.
  if (current.trim() === '' && trimmed.endsWith('|')) {
    // trailing pipe: nothing to push
  } else {
    cells.push(current.trim())
  }
  return cells
}

const SEPARATOR_CELL = /^:?-{3,}:?$/

/**
 * Parse the first Markdown table found in `lines`.
 * `startLine` is the 1-based line number of `lines[0]` in the source file.
 */
export function parseMarkdownTable(
  lines: string[],
  file: string,
  startLine = 1,
  expectedColumns?: number,
): ParsedTable {
  const tableLines = lines
    .map((line, i) => ({ line, number: startLine + i }))
    .filter(({ line }) => line.trim().startsWith('|'))
  if (tableLines.length < 2) {
    throw new Error(`Missing Markdown table in ${file}`)
  }
  const headers = splitTableRow(tableLines[0].line)
  const separator = splitTableRow(tableLines[1].line)
  if (
    separator.length !== headers.length
    || !separator.every(cell => SEPARATOR_CELL.test(cell))
  ) {
    throw new Error(
      `Invalid table separator in ${file} at line ${tableLines[1].number}: ${tableLines[1].line}`,
    )
  }
  if (expectedColumns !== undefined && headers.length !== expectedColumns) {
    throw new Error(
      `Unexpected table header in ${file} at line ${tableLines[0].number}: `
      + `expected ${expectedColumns} columns, got ${headers.length} (${headers.join(' | ')})`,
    )
  }
  const rows: TableRow[] = []
  for (const { line, number } of tableLines.slice(2)) {
    const cells = splitTableRow(line)
    if (cells.length !== headers.length) {
      throw new Error(
        `Unexpected table row in ${file} at line ${number}: `
        + `expected ${headers.length} cells, got ${cells.length}: ${line}`,
      )
    }
    rows.push({ cells, line: number, raw: line })
  }
  return { headers, rows }
}

/** Extract the lines of the `## <heading>` section (up to the next `## `). */
export function sectionLines(text: string, heading: string): { lines: string[]; startLine: number } | null {
  const marker = `## ${heading}`
  const idx = text.indexOf(marker)
  if (idx === -1) return null
  const after = text.slice(idx + marker.length)
  const next = after.search(/^## /m)
  const section = next === -1 ? after : after.slice(0, next)
  const startLine = text.slice(0, idx).split('\n').length + 1
  return { lines: section.split('\n'), startLine }
}

/** Extract the lines of a `### <heading>` subsection. */
export function subsectionLines(text: string, heading: string): { lines: string[]; startLine: number } | null {
  const marker = `### ${heading}`
  const idx = text.indexOf(marker)
  if (idx === -1) return null
  const after = text.slice(idx + marker.length)
  const next = after.search(/^## /m)
  const section = next === -1 ? after : after.slice(0, next)
  const startLine = text.slice(0, idx).split('\n').length + 1
  return { lines: section.split('\n'), startLine }
}

const DANGEROUS_TAGS = /<(script|style|iframe|object|embed|form|base|link|meta|title|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi
const DANGEROUS_TAG_OPEN = /<(script|style|iframe|object|embed|form|base|link|meta|title|noscript)\b[^>]*\/?>/gi
const EVENT_ATTR = /\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi
const JS_URL = /\s(href|src|xlink:href)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi

function isSafeUrl(value: string): boolean {
  const v = value.trim().replace(/^["']|["']$/g, '').trim().toLowerCase()
  if (v.startsWith('#') || v.startsWith('/') || v.startsWith('./') || v.startsWith('../')) return true
  return /^(https?|mailto):/.test(v)
}

/**
 * Sanitize rendered inline HTML for safe `v-html` use.
 * Removes script-like elements, event handlers and non-http(s) URLs.
 * Content is maintainer-authored Markdown, so this is defence in depth.
 */
export function sanitizeInlineHtml(html: string): string {
  return html
    .replace(DANGEROUS_TAGS, '')
    .replace(DANGEROUS_TAG_OPEN, '')
    .replace(EVENT_ATTR, '')
    .replace(JS_URL, (match, attr, value) => (isSafeUrl(value) ? match : ` ${attr}="#"`))
}

/** Strip HTML tags and Markdown link syntax, leaving plain text. */
export function stripToText(input: string): string {
  return input
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Extract `<kbd>` status labels from a device cell. */
export function extractStatuses(cell: string): string[] {
  return [...cell.matchAll(/<kbd>(.*?)<\/kbd>/g)].map(m => m[1].trim()).filter(Boolean)
}

/** First external (http/https) URL in a Markdown/HTML fragment, if any. */
export function extractFirstUrl(fragment: string): string | null {
  const match = fragment.match(/https?:\/\/[^\s)"'\]]+/)
  return match ? match[0].replace(/[.,;:]$/, '') : null
}

/** Stable, URL-safe identifier for a table row. */
export function rowId(...parts: string[]): string {
  const slug = parts
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return slug || 'entry'
}
