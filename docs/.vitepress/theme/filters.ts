import type { DeviceEntry } from '../data/devices.data'
import type { ModuleEntry } from '../data/modules.data'

/**
 * Normalize text for search: lowercase, accent-insensitive, and
 * punctuation-insensitive *between* tokens. Dots, hyphens and underscores
 * inside a token are kept so `6.12.69` or `SM-S948B` match as whole strings
 * instead of loose numeric fragments.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, ' ')
    .split(' ')
    .map(token => token.replace(/^[._-]+|[._-]+$/g, ''))
    .filter(Boolean)
    .join(' ')
}

export function tokenize(query: string): string[] {
  return normalize(query).split(' ').filter(Boolean)
}

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
}

const deviceSearchCache = new WeakMap<DeviceEntry, { text: string, compact: string }>()

/**
 * Searchable text for a device, derived on demand from the rendered columns
 * (so the client payload does not ship a duplicate plain-text copy).
 */
export function deviceSearchText(entry: DeviceEntry): { text: string, compact: string } {
  let cached = deviceSearchCache.get(entry)
  if (!cached) {
    const text = normalize([
      entry.brand,
      entry.page.split('/').pop() ?? '',
      entry.name,
      entry.model,
      entry.kernel,
      entry.loader,
      entry.statuses.join(' '),
      ...entry.columns.map(column => decodeEntities(column.html.replace(/<[^>]+>/g, ' '))),
    ].join(' '))
    cached = { text, compact: text.replace(/ /g, '') }
    deviceSearchCache.set(entry, cached)
  }
  return cached
}

/** Every query token must appear; `pixel10` also matches `Pixel 10`. */
function matchesText(haystack: { text: string, compact: string }, query: string): boolean {
  return tokenize(query).every(term => haystack.text.includes(term) || (term.length >= 4 && haystack.compact.includes(term)))
}

function matches(search: string, query: string): boolean {
  const text = normalize(search)
  return matchesText({ text, compact: text.replace(/ /g, '') }, query)
}

export type Provenance = 'hardware' | 'experimental' | 'profile' | 'failed'

/** Map the documented status vocabulary to an evidence level. */
export function provenanceOf(entry: DeviceEntry): Provenance {
  const statuses = entry.statuses
  if (statuses.includes('Upstream profile') || statuses.includes('Unverified candidate')) return 'profile'
  if (statuses.includes('Not supported')) return 'failed'
  if (statuses.includes('Experimental')) return 'experimental'
  return 'hardware'
}

export const PROVENANCE_LABELS: Record<Provenance, string> = {
  hardware: 'Hardware-tested',
  experimental: 'Experimental',
  profile: 'Profile only',
  failed: 'Not supported',
}

/** Root-method keywords recognized in loader / kernel text. */
export const METHODS = [
  'GhostLock',
  'DirtyFrag',
  'CVE-2026-98260',
  'CVE-2026-64560',
  'CVE-2026-43499',
  'CVE-2026-43284',
  'CVE-2025-21479',
  'CVE-2026-49881',
  'Shark',
  'TimerRoot',
  'DFRoot',
  'KernelSU',
] as const

export function methodOf(entry: DeviceEntry): string {
  const haystack = deviceSearchText(entry).text
  for (const method of METHODS) {
    if (haystack.toLowerCase().includes(method.toLowerCase())) return method
  }
  return 'Other'
}

export interface DeviceFilters {
  provenance?: string
  method?: string
  sort?: string
}

export function filterDevices(
  entries: DeviceEntry[],
  query: string,
  brand: string,
  status: string,
  filters: DeviceFilters = {},
): DeviceEntry[] {
  const filtered = entries.filter(entry =>
    (!brand || entry.brand === brand)
    && (!status || entry.statuses.includes(status))
    && (!filters.provenance || provenanceOf(entry) === filters.provenance)
    && (!filters.method || methodOf(entry) === filters.method)
    && matchesText(deviceSearchText(entry), query),
  )
  switch (filters.sort) {
    case 'name':
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    case 'brand':
      return [...filtered].sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name))
    case 'status':
      return [...filtered].sort((a, b) => a.status.localeCompare(b.status) || a.name.localeCompare(b.name))
    default:
      return filtered
  }
}

export function filterModules(entries: ModuleEntry[], query: string, category: string, status: string, kind: string) {
  return entries.filter(entry =>
    (!category || entry.category === category)
    && (!status || entry.status === status)
    && (!kind || entry.kind === kind)
    && matches(entry.search, query))
}

/** Parse `?q=…&brand=…` style query state (shared by the explorers). */
export function parseQueryState(search: string): Record<string, string> {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const out: Record<string, string> = {}
  for (const [key, value] of params) {
    if (value) out[key] = value
  }
  return out
}

/** Build a query string from explorer state (empty values omitted). */
export function buildQueryState(state: Record<string, string>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(state)) {
    if (value) params.set(key, value)
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export interface Diagnostics {
  model: string
  device: string
  build: string
  android: string
  patch: string
  kernel: string
  pageSize: string
}

/**
 * Parse pasted `adb shell` output (getprop / uname / getconf) on the client.
 * Pure and side-effect free: nothing is stored or uploaded.
 */
export function parseDiagnostics(text: string): Diagnostics {
  // Accepts `getprop` output (`[ro.product.model]: [X]`), `key=value` or
  // `key: value` lines, plus raw `uname -r` / `getconf PAGE_SIZE` output.
  const prop = (key: string): string => {
    const escaped = key.replace(/\./g, '\\.')
    const patterns = [
      new RegExp(`\\[?${escaped}\\]?\\s*:\\s*\\[([^\\]]*)\\]`),
      new RegExp(`${escaped}\\s*[=:]\\s*(\\S+)`),
    ]
    for (const pattern of patterns) {
      const match = text.match(pattern)
      if (match && match[1].trim()) return match[1].trim()
    }
    return ''
  }
  const grab = (patterns: RegExp[]): string => {
    for (const pattern of patterns) {
      const match = text.match(pattern)
      if (match) return match[1].trim()
    }
    return ''
  }
  return {
    model: prop('ro.product.model'),
    device: prop('ro.product.device'),
    build: prop('ro.build.display.id') || prop('ro.build.fingerprint'),
    android: prop('ro.build.version.release'),
    patch: prop('ro.build.version.security_patch'),
    kernel: grab([/Linux version\s+(\S+)/, /uname -r[=:]\s*(\S+)/, /(?:^|\s)(\d+\.\d+\.\d+-[A-Za-z0-9._+\-]+)(?=\s|$)/m]),
    pageSize: grab([/PAGE_SIZE[=:]\s*(\d+)/, /^\s*(4096|16384|65536)\s*$/m]),
  }
}

/** Score how well a device entry matches parsed diagnostics (0 = no match). */
export function matchScore(entry: DeviceEntry, diag: Diagnostics): number {
  let score = 0
  // Whole-token matching so a short codename never matches inside another.
  const haystack = ` ${deviceSearchText(entry).text} `
  const has = (value: string) => {
    const needle = normalize(value)
    return Boolean(needle) && haystack.includes(` ${needle} `)
  }
  if (diag.kernel && normalize(entry.kernel) && normalize(entry.kernel) === normalize(diag.kernel)) score += 4
  else if (diag.kernel && has(diag.kernel)) score += 3
  if (diag.model && has(diag.model)) score += 2
  if (diag.device && has(diag.device)) score += 2
  if (diag.build && has(diag.build)) score += 1
  return score
}
