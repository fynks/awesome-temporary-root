/** Minimal shape of an indexed device entry, as stored in `devices.data.ts`. */
/** One rendered table column of a device row. */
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
  kind: DeviceKind
  /** The `<kbd>` labels in source order. */
  statuses: readonly DeviceStatus[]
  /** The labels as one display string (`Tested · Experimental`). */
  status: string
  /** First kernel-looking backtick span, when present. */
  kernel: string
  /** Loader text after `Loader:` / `Guide:`, when present. */
  loader: string
  sourceUrl: string | null
  columns: readonly DeviceColumn[]
}

/** Minimal shape of an indexed module entry, as stored in `modules.data.ts`. */
export interface ModuleEntry {
  id: string
  name: string
  category: string
  status: string
  notes: string
  kind: string
  search: string
}

/**
 * Evidence level of a device row, most specific first. A closed union, so the
 * UI cannot invent a fifth level: `profile` is a kernel profile with no
 * hardware run, `failed` is a run that did not root, `experimental` is a
 * partial or unstable run, and `hardware` is a run that rooted.
 */
export type DeviceKind = 'hardware' | 'experimental' | 'profile' | 'failed'

/** The `<kbd>` vocabulary, plus `Unknown` for rows that carry no label. */
export type DeviceStatus = keyof typeof STATUS_LABELS

/** Statuses that map onto one evidence level; the loader validates the rest. */
export const STATUS_LABELS = {
  'Maintainer Verified': 'hardware',
  'User Reported': 'hardware',
  Tested: 'hardware',
  Experimental: 'experimental',
  'Upstream profile': 'profile',
  'Unverified candidate': 'profile',
  'Not supported': 'failed',
  Unknown: 'hardware',
} as const satisfies Record<string, DeviceKind>

/**
 * Client search and filtering for the explorers. Each device row ships its
 * rendered columns; the folded search text is derived here once per device and
 * cached, so the client payload carries no duplicate plain-text copy.
 *
 * Pure module: no imports at runtime, so it is testable from Node/Bun directly.
 */

/** Fold for search: lowercase, accent-free, punctuation-free between tokens. */
export const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, ' ')
    .split(' ')
    .map(token => token.replace(/^[._-]+|[._-]+$/g, ''))
    .filter(Boolean)
    .join(' ')

const ENTITIES: readonly (readonly [string, string])[] = [
  ['&lt;', '<'],
  ['&gt;', '>'],
  ['&quot;', '"'],
  ['&#0?39;', "'"],
  ['&amp;', '&'],
]

/** Fold the plain text of a rendered HTML fragment. */
const foldHtml = (html: string): string =>
  normalize(ENTITIES.reduce((text, [pattern, value]) => text.replaceAll(pattern, value), html).replace(/<[^>]+>/g, ' '))

const folded = new WeakMap<DeviceEntry, string>()

/** Searchable text of a device, folded once and cached. */
export function searchText(entry: DeviceEntry): string {
  const cached = folded.get(entry)
  if (cached) return cached
  const text = normalize([entry.name, entry.brand, entry.status, ...entry.columns.map(column => foldHtml(column.html))].join(' '))
  folded.set(entry, text)
  return text
}

/** Fold a query once, then test every entry against the same tokens. */
const tokensOf = (query: string): string[] => normalize(query).split(' ').filter(Boolean)

/** Every folded token must appear; a 4+ character token may span words. */
const matches = (tokens: readonly string[], text: string): boolean =>
  tokens.every(token => text.includes(token) || (token.length >= 4 && text.replaceAll(' ', '').includes(token)))

/** Root-method keywords recognized in a device's loader or kernel text. */
export const METHODS = [
  'GhostLock',
  'DirtyFrag',
  'TimerRoot',
  'DFRoot',
  'Shark',
  'KernelSU',
  'CVE-2026-98260',
  'CVE-2026-64560',
  'CVE-2026-43499',
  'CVE-2026-43284',
  'CVE-2026-49881',
  'CVE-2025-21479',
] as const

export type Method = (typeof METHODS)[number]

/** A method, or `Other` for a row that names none of them. */
export type MethodName = Method | 'Other'

/** The method a row names, from its loader or kernel text, else `Other`. */
export const methodOf = (entry: DeviceEntry): MethodName =>
  METHODS.find(method => `${entry.loader} ${entry.kernel}`.toLowerCase().includes(method.toLowerCase())) ?? 'Other'

/** Every evidence level, most specific first (the loader keeps the first match). */
export const KINDS = ['profile', 'failed', 'experimental', 'hardware'] as const

/** Evidence-level labels, in display order. */
export const KIND_UI: Record<DeviceKind, { label: string }> = {
  hardware: { label: 'Hardware-tested' },
  experimental: { label: 'Experimental' },
  profile: { label: 'Profile only' },
  failed: { label: 'Not supported' },
}

/**
 * The symbol shown beside a row's status labels. Unlike the evidence level this
 * is per status: `Tested` outranks a mere `User Reported`, so the two carry
 * different marks even though both are hardware evidence.
 */
export const STATUS_ICONS: readonly (readonly [string, string])[] = [
  ['Maintainer Verified', '✓'],
  ['Tested', '✓'],
  ['User Reported', '◐'],
  ['Experimental', '⚠'],
  ['Upstream profile', '○'],
  ['Unverified', '○'],
  ['Not supported', '✕'],
]

/** The symbol for a row's status labels, most specific first. */
export const statusIcon = (status: string): string =>
  STATUS_ICONS.find(([label]) => status.includes(label))?.[1] ?? '·'

/** Evidence levels in display order, with their labels for the dropdown. */
export const KIND_LIST: readonly { value: DeviceKind; label: string }[] = (
  ['hardware', 'experimental', 'profile', 'failed'] as const
).map(kind => ({ value: kind, label: KIND_UI[kind].label }))

export const SORTS = ['name', 'brand', 'status'] as const
export type Sort = (typeof SORTS)[number]

/** Sort orders, with the labels the dropdown shows. */
export const SORT_LIST: readonly { value: Sort; label: string }[] = [
  { value: 'name', label: 'Device name A–Z' },
  { value: 'brand', label: 'Brand A–Z' },
  { value: 'status', label: 'Status A–Z' },
]

/** Explorer state as read back from the URL: every value is a string. */
export type QueryState = Readonly<Record<string, string>>

/** A facet value: one string, several labels, or `undefined` when unset. */
type FacetValue = string | readonly string[] | undefined

/** An empty filter matches everything; otherwise the value must contain it. */
const facetMatches = (value: FacetValue, filter: string): boolean =>
  !filter || (Array.isArray(value) ? value.includes(filter) : value === filter)

/** Every facet is independent, so `{}` matches every row. */
const allFacetsMatch = (values: Record<string, FacetValue>, filters: QueryState): boolean =>
  Object.entries(filters).every(([facet, filter]) => facetMatches(values[facet], filter))

/** Sort comparators; ties fall back to the name. */
const COMPARE: Record<Sort, (a: DeviceEntry, b: DeviceEntry) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  brand: (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name),
  status: (a, b) => a.status.localeCompare(b.status) || a.name.localeCompare(b.name),
}

/** Filter and sort devices; `q` searches and `sort` orders the result. */
export function filterDevices(entries: DeviceEntry[], state: QueryState): DeviceEntry[] {
  const { q = '', sort = '', ...facets } = state
  const tokens = tokensOf(q)
  const filtered = entries.filter(entry =>
    allFacetsMatch(
      { brand: entry.brand, status: entry.statuses, kind: entry.kind, method: methodOf(entry) },
      facets,
    ) && matches(tokens, searchText(entry)))
  const sortBy = SORTS.find(value => value === sort)
  return sortBy ? [...filtered].sort(COMPARE[sortBy]) : filtered
}

/** Filter modules; module search text is folded once at load time. */
export const filterModules = (entries: ModuleEntry[], state: QueryState): ModuleEntry[] => {
  const { q = '', ...facets } = state
  const tokens = tokensOf(q)
  return entries.filter(entry =>
    allFacetsMatch({ category: entry.category, status: entry.status, kind: entry.kind }, facets)
    && matches(tokens, entry.search))
}

/** Read explorer state from a `?a=…` URL query, ignoring empty values. */
export const parseQueryState = (search: string): QueryState =>
  Object.fromEntries([...new URLSearchParams(search)].filter(([, value]) => value))

/** Build a `?a=…` URL query from explorer state, ignoring empty values. */
export const buildQueryState = (state: QueryState): string =>
  new URLSearchParams(Object.entries(state).filter(([, value]) => value)).toString()

export interface Diagnostics {
  model: string
  device: string
  build: string
  android: string
  patch: string
  kernel: string
  pageSize: string
}

/** Each diagnostic field, with its label and the patterns that find it. */
export const DIAGNOSTICS = {
  model: { label: 'Model', patterns: [/\[?ro\.product\.model\]?\s*[:=]\s*\[?([^\]\n]*)\]?/] },
  device: { label: 'Codename', patterns: [/\[?ro\.product\.device\]?\s*[:=]\s*\[?([^\]\n]*)\]?/] },
  build: { label: 'Build', patterns: [/\[?ro\.build\.display\.id\]?\s*[:=]\s*\[?([^\]\n]*)\]?/, /\[?ro\.build\.fingerprint\]?\s*:\s*\[([^\]]*)\]/] },
  android: { label: 'Android', patterns: [/\[?ro\.build\.version\.release\]?\s*[:=]\s*\[?([^\]\n]*)\]?/] },
  patch: { label: 'Security patch', patterns: [/\[?ro\.build\.version\.security_patch\]?\s*[:=]\s*\[?([^\]\n]*)\]?/] },
  kernel: { label: 'Kernel', patterns: [/Linux version\s+(\S+)/, /uname -r[=:]\s*(\S+)/, /(?:^|\s)(\d+\.\d+\.\d+-[A-Za-z0-9._+-]+)(?=\s|$)/m] },
  pageSize: { label: 'Page size', patterns: [/PAGE_SIZE[=:]\s*(\d+)/, /^\s*(4096|16384|65536)\s*$/m] },
} as const satisfies Record<keyof Diagnostics, { label: string; patterns: readonly RegExp[] }>

/** The value of one diagnostic field, read from the pasted text. */
const diagnosticValue = (text: string, patterns: readonly RegExp[]): string =>
  patterns.map(pattern => text.match(pattern)?.[1].trim()).find(Boolean) ?? ''

/**
 * Parse pasted `adb shell` output (getprop / uname / getconf) in the browser.
 * Pure and side-effect free: nothing is stored or uploaded.
 */
export const parseDiagnostics = (text: string): Diagnostics => ({
  model: diagnosticValue(text, DIAGNOSTICS.model.patterns),
  device: diagnosticValue(text, DIAGNOSTICS.device.patterns),
  build: diagnosticValue(text, DIAGNOSTICS.build.patterns),
  android: diagnosticValue(text, DIAGNOSTICS.android.patterns),
  patch: diagnosticValue(text, DIAGNOSTICS.patch.patterns),
  kernel: diagnosticValue(text, DIAGNOSTICS.kernel.patterns),
  pageSize: diagnosticValue(text, DIAGNOSTICS.pageSize.patterns),
})

/** Score a device against parsed diagnostics; 0 means no match at all. */
export function matchScore(entry: DeviceEntry, diag: Diagnostics): number {
  const haystack = ` ${searchText(entry)} `
  const has = (value: string): number => (value && haystack.includes(` ${normalize(value)} `) ? 1 : 0)
  const exact = normalize(diag.kernel) === normalize(entry.kernel)
  return (exact ? 4 : 3 * has(diag.kernel)) + 2 * has(diag.model) + 2 * has(diag.device) + has(diag.build)
}
