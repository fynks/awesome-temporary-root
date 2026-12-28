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
  /** First external URL in the `Loader:` / `Guide:` segment, or '' when the row links none. */
  loaderUrl: string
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

/** True when a `<kbd>` label names a known status. */
export const isDeviceStatus = (value: string): value is DeviceStatus => Object.hasOwn(STATUS_LABELS, value)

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

interface Haystack {
  /** Folded text, for token matching. */
  text: string
  /** The same text with no spaces, so a token can span words. */
  compact: string
  /** Distinct tokens, for typo tolerance. */
  tokens: string[]
  /** Folded device name; the strongest place a query can match. */
  name: string
  /** Folded brand; weaker than the name, stronger than a card field. */
  brand: string
  /** Name words, split once so typo scoring allocates nothing per query. */
  nameWords: string[]
  /** Brand words, split once for the same reason. */
  brandWords: string[]
}

const haystacks = new WeakMap<DeviceEntry, Haystack>()

/** Searchable text of a device, folded once and cached. */
function haystack(entry: DeviceEntry): Haystack {
  const cached = haystacks.get(entry)
  if (cached) return cached
  const name = normalize(entry.name)
  const brand = normalize(entry.brand)
  // `name` and `brand` are already folded, so folding them again with the rest
  // costs one pass instead of three.
  // The loader name and URL are indexed explicitly: the card fields no longer
  // repeat the `Loader:` clause, but searching a loader must keep working.
  const text = normalize([name, brand, entry.status, entry.loader, entry.loaderUrl, ...entry.columns.map(column => foldHtml(column.html))].join(' '))
  const built = {
    text,
    compact: text.replaceAll(' ', ''),
    tokens: [...new Set(text.split(' '))],
    name,
    brand,
    nameWords: name.split(' '),
    brandWords: brand.split(' '),
  }
  haystacks.set(entry, built)
  return built
}

/** Searchable text of a device, folded once and cached. */
export const searchText = (entry: DeviceEntry): string => haystack(entry).text

/** Plain text of a rendered HTML fragment: tags stripped, entities decoded. */
export const plainText = (html: string): string => ENTITIES
  .reduce((text, [pattern, value]) => text.replaceAll(pattern, value), html)
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

/** Escape plain text for safe interpolation into `v-html`. */
export const escapeHtml = (text: string): string => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Query terms worth painting on a card. A two-character code (`F5`, `S24`) is a
 * real model fragment, a two-character word is not, so bare words need three.
 */
const highlightTerms = (query: string): string[] => [...new Set(
  query.split(/\s+/)
    .map(term => term.trim())
    .filter(term => term.length >= 2 && (!/^[a-z]+$/i.test(term) || term.length >= 3)),
)].sort((a, b) => b.length - a.length)

/**
 * Wrap query terms in `<mark>` so a reader sees why a card is in the results
 * instead of hunting the term through build and kernel prose. Only the text
 * between tags is touched — attributes and existing markup (`<kbd>`, `<code>`,
 * links) pass through unchanged — and a term must stand on its own, so `s24`
 * never paints the inside of a longer code.
 */
export const highlightHtml = (html: string, query: string): string => {
  const terms = highlightTerms(query)
  if (!terms.length) return html
  const pattern = new RegExp(`(^|[^A-Za-z0-9])(${terms.map(escapeRegExp).join('|')})(?![A-Za-z0-9])`, 'gi')
  return html.split(/(<[^>]+>)/g)
    .map(part => (part.startsWith('<') ? part : part.replace(pattern, '$1<mark>$2</mark>')))
    .join('')
}

/** True for the column that carries the model number or codename, whatever the brand page calls it. */
export const isModelColumn = (label: string): boolean => /model|codename/i.test(label)

/** The model-or-codename column of a row, when its brand page has one. */
export const modelColumnOf = (entry: DeviceEntry): DeviceColumn | undefined =>
  entry.columns.find(column => isModelColumn(column.label))

/** The model numbers and codenames of a row as plain text, or '' when the row carries none (Pixel rows name the model). */
export const modelOf = (entry: DeviceEntry): string => {
  const column = modelColumnOf(entry)
  return column ? plainText(column.html) : ''
}

/**
 * The loader name alone: everything before the first `;` caveat in the
 * `Loader:` text. Long descriptive names (a repository slug followed by its
 * whole parenthetical pitch) are cut to the name, then to a word boundary, so
 * the strip stays a glance instead of a paragraph; the card body keeps the
 * full text.
 */
export const loaderLabel = (entry: DeviceEntry): string => {
  let label = entry.loader.split(';')[0]?.trim().replace(/\s+/g, ' ') ?? ''
  // A `;` caveat can land inside a parenthetical, leaving it unclosed.
  if (label.split('(').length > label.split(')').length) label = label.split(' (')[0]?.trim() ?? label
  if (label.length > 60) {
    const name = label.split(' (')[0]?.trim() ?? ''
    if (name.length >= 3) label = name
  }
  if (label.length > 110) {
    const cut = label.slice(0, 110)
    label = `${cut.slice(0, cut.lastIndexOf(' ')).trim()}…`
  }
  return label
}

/** Fold a query once, then test every entry against the same tokens. */
const tokensOf = (query: string): string[] => normalize(query).split(' ').filter(Boolean)

/** The folded tokens of a query, for components that highlight or explain a match. */
export const searchTokens = tokensOf

/** Every folded token must appear; a 4+ character token may span words. */
const matches = (tokens: readonly string[], text: string): boolean => {
  // The space-free copy is only needed for one or more 4+ character tokens, and
  // building it once per row beats rebuilding it once per token.
  const compact = tokens.some(token => token.length >= 4) ? text.replaceAll(' ', '') : ''
  return tokens.every(token =>
    text.includes(token) || (token.length >= 4 && compact.includes(token)))
}

/**
 * How many single-character edits turn `a` into `b`, giving up as soon as the
 * answer is known to exceed `limit`. Only a short window of each token is
 * inspected, so a long field cannot dominate the cost.
 */
function editsWithin(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    // |i - j| > limit can never finish within `limit`, so skip that band.
    let rowBest = current[0]
    const start = Math.max(1, i - limit)
    const end = Math.min(b.length, i + limit)
    if (start > 1) current[start - 1] = limit + 1
    for (let j = start; j <= end; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost)
      if (current[j] < rowBest) rowBest = current[j]
    }
    if (rowBest > limit) return limit + 1
    previous = current
  }
  return previous[b.length] ?? limit + 1
}

/**
 * Only words get typo tolerance. A model or build code (`OPD2415`, `SM-S948B`)
 * is one character away from a different device, so those must match exactly.
 */
const isWord = (token: string): boolean => /^[a-z]{4,}$/.test(token)

/** One edit per five characters, so `pixel` (5) allows one and `kernelsu` (8) allows one. */
const typoBudget = (token: string): number => (isWord(token) ? Math.floor(token.length / 5) : 0)

/** True when `word` is within the typo budget of `token`; long tokens also match as prefixes. */
function nearWord(token: string, word: string): boolean {
  const budget = typoBudget(token)
  if (budget === 0) return false
  if (word.startsWith(token)) return true
  if (word.length < token.length - budget || word.length > token.length + budget) return false
  return editsWithin(token, word, budget) <= budget
}

const EDITS: readonly (readonly [RegExp, string])[] = [
  [/[aeiou]+/g, ''],
  [/([a-z])\1+/g, '$1'],
]

/** Consonant skeleton, so `samsng`, `samsung` and `sm Sung` compare equal. */
const skeleton = (token: string): string => EDITS.reduce((text, [pattern, to]) => text.replace(pattern, to), token)

/**
 * Score one query token against a device: `0` when it does not match, higher
 * is better. An exact name hit scores 4, a brand hit 3, a brand typo 2, a card
 * field 1, and a consonant-skeleton hit 0.5 — so a real match always outranks
 * an approximate one, and the device you named outranks its brand-mates.
 */
function tokenScore(token: string, hay: Haystack): number {
  if (hay.name.includes(token)) return 4
  if (hay.brand.includes(token)) return 3
  const inBody = hay.text.includes(token) || (token.length >= 4 && hay.compact.includes(token))
  if (inBody) return 1
  if (hay.tokens.some(word => nearWord(token, word))) {
    return hay.nameWords.some(word => nearWord(token, word))
      || hay.brandWords.some(word => nearWord(token, word)) ? 2 : 1
  }
  // Last resort: compare consonant skeletons, which absorbs inserted vowels.
  if (isWord(token) && token.length >= 5) {
    const stem = skeleton(token)
    if (stem.length >= 2 && hay.tokens.some(word => skeleton(word).startsWith(stem))) return 0.5
  }
  return 0
}

/** The outcome of matching one device against a query. */
interface Scored {
  score: number
  /** True when a token only matched approximately, so the result is a guess. */
  fuzzy: boolean
}

/** Score a device against every query token; `undefined` when one does not match. */
function scoreEntry(tokens: readonly string[], hay: Haystack): Scored | undefined {
  let score = 0
  let fuzzy = false
  for (const token of tokens) {
    const value = tokenScore(token, hay)
    if (!value) return undefined
    // Below 1 means the token was only guessed at, never truly found.
    if (value < 1) fuzzy = true
    score += value
  }
  return { score, fuzzy }
}

/** True when a query only matched through typo tolerance rather than exactly. */
export const isApproximate = (tokens: readonly string[], entry: DeviceEntry): boolean =>
  scoreEntry(tokens, haystack(entry))?.fuzzy ?? false

/** One place a query matched, named for a "why this matched" chip on the card. */
export interface MatchReason {
  label: string
  value: string
}

/** Why a device is in the results for a query, plus whether the match was guessed. */
export interface MatchExplanation {
  reasons: MatchReason[]
  /** True when a token only matched approximately, so the result is a guess. */
  fuzzy: boolean
}

/**
 * Explain a search hit in the order a reader checks it: name, model, kernel,
 * loader, brand, then the rest of the row. Exact hits only — a fuzzy hit gets
 * no reasons and is flagged instead, so a guessed spelling never reads as a
 * confirmed match. Values stay short (the first model of a combined row, the
 * kernel string, the loader name); the card body carries the full text.
 */
export const explainMatch = (entry: DeviceEntry, query: string): MatchExplanation => {
  const hay = haystack(entry)
  const tokens = tokensOf(query)
  const fuzzy = scoreEntry(tokens, hay)?.fuzzy ?? false
  if (!tokens.length) return { reasons: [], fuzzy: false }
  const hit = (folded: string): boolean =>
    tokens.some(token => folded.includes(token) || (token.length >= 4 && folded.replaceAll(' ', '').includes(token)))
  const reasons: MatchReason[] = []
  const push = (label: string, value: string): void => {
    if (value && !reasons.some(reason => reason.label === label)) reasons.push({ label, value })
  }
  if (tokens.some(token => hay.name.includes(token))) push('Name match', entry.name)
  const modelCol = modelColumnOf(entry)
  if (modelCol && hit(normalize(plainText(modelCol.html)))) {
    push('Model match', plainText(modelCol.html).split(',')[0]?.trim() ?? '')
  }
  const kernel = normalize(entry.kernel)
  if (kernel && tokens.some(token => kernel.includes(token) || token.includes(kernel))) {
    push('Kernel match', entry.kernel)
  }
  if (hit(normalize(entry.loader))) push('Loader match', loaderLabel(entry) || entry.loader)
  if (tokens.some(token => hay.brand.includes(token))) push('Brand match', entry.brand)
  const body = entry.columns.find(column => column !== modelCol && hit(normalize(plainText(column.html))))
  if (body) push('In build details', body.label)
  return { reasons, fuzzy }
}

/** Root-method keywords recognized in a device's loader or kernel text. */
export const METHODS = [
  'GhostLock',
  'DirtyFrag',
  "Chillet's Laboratory",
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

/** Method names pre-folded once, so a facet pass does not lowercase them again. */
const METHOD_KEYS: readonly (readonly [Method, string])[] =
  METHODS.map(method => [method, method.toLowerCase()] as const)

const methods = new WeakMap<DeviceEntry, MethodName>()

/** The method a row names, from its loader or kernel text, else `Other`. */
export const methodOf = (entry: DeviceEntry): MethodName => {
  const cached = methods.get(entry)
  if (cached) return cached
  const text = `${entry.loader} ${entry.kernel}`.toLowerCase()
  const found = METHOD_KEYS.find(([, key]) => text.includes(key))?.[0] ?? 'Other'
  methods.set(entry, found)
  return found
}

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

/**
 * Facet options for one facet: distinct values, alphabetical, each carrying how
 * many rows offer it so a dropdown says where the data actually is. Counts are
 * totals for the whole index, not just the current query.
 */
export const facetOptions = (items: readonly string[]): { value: string; label: string }[] => {
  const counts = new Map<string, number>()
  for (const item of items) {
    if (item) counts.set(item, (counts.get(item) ?? 0) + 1)
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b))
    .map(([value, count]) => ({ value, label: `${value} (${count})` }))
}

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

/**
 * Filter and sort devices; `q` searches and `sort` orders the result.
 *
 * A search ranks as well as filters: without an explicit sort, the rows whose
 * name or brand match come first, then the rest of the matches. A query that
 * matches nothing exactly falls back to near matches (typos, missing vowels)
 * so a small slip still finds the device instead of an empty page.
 */
export function filterDevices(entries: DeviceEntry[], state: QueryState): DeviceEntry[] {
  const { q = '', sort = '', ...facets } = state
  const tokens = tokensOf(q)
  const candidates = entries.filter(entry =>
    allFacetsMatch(
      { brand: entry.brand, status: entry.statuses, kind: entry.kind, method: methodOf(entry) },
      facets,
    ))

  // Score everything, then keep the hits; an absent score means "no match".
  const scored = tokens.length
    ? candidates.flatMap(entry => {
        const hit = scoreEntry(tokens, haystack(entry))
        return hit ? [{ entry, score: hit.score }] : []
      })
    : candidates.map(entry => ({ entry, score: 0 }))

  const sortBy = SORTS.find(value => value === sort)
  if (sortBy) return scored.map(({ entry }) => entry).sort(COMPARE[sortBy])
  if (!tokens.length) return candidates
  // Rank by score, but keep the source order inside a score band so the list
  // reads the same every time (no tie-break by insertion luck).
  return scored
    .map((hit, index) => ({ ...hit, index }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ entry }) => entry)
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
