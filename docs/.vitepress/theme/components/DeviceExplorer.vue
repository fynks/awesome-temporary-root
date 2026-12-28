<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { data as devices } from '../../data/devices.data.ts'
import {
  filterDevices,
  KIND_LIST,
  KIND_UI,
  matchScore,
  DIAGNOSTICS,
  isModelColumn,
  statusIcon,
  methodOf,
  parseDiagnostics,
  facetOptions,
  SORT_LIST,
  escapeHtml,
  explainMatch,
  highlightHtml,
  loaderLabel,
  modelOf,
  normalize,
  plainText,
  searchTokens,
  type DeviceEntry,
  type Diagnostics,
} from '../filters.ts'
import FacetSelect from './FacetSelect.vue'
import FilterChips from './FilterChips.vue'
import { useSearchHotkey } from './useSearchHotkey.ts'
import { useUrlState } from './useUrlState.ts'

const state = useUrlState(['q', 'brand', 'status', 'kind', 'method', 'sort'])
const limit = ref(24)
const diagText = ref('')
const diagResult = ref<Diagnostics | null>(null)
const diagOpen = ref(false)
const copied = ref('')
const highlightId = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
useSearchHotkey(searchInput)

/** A dropdown facet: the state key it edits and the options it offers. */
interface Facet {
  key: 'brand' | 'status' | 'method' | 'sort'
  label: string
  empty: string
  options: readonly { value: string; label: string }[]
}

/**
 * Every dropdown facet, in one place. Evidence level is not a dropdown: it is
 * the quick-filter row under the search, one tap instead of a menu, with the
 * count of rows behind each level.
 */
const FACETS: Facet[] = [
  { key: 'brand', label: 'Brand', empty: 'All brands', options: facetOptions(devices.map(device => device.brand)) },
  { key: 'status', label: 'Status', empty: 'All statuses', options: facetOptions(devices.flatMap(device => device.statuses)) },
  { key: 'method', label: 'Method', empty: 'All methods', options: facetOptions(devices.map(methodOf).filter(method => method !== undefined)) },
  { key: 'sort', label: 'Sort', empty: 'Default order', options: SORT_LIST },
]

/** Rows behind each evidence level, for the quick-filter row. */
const kindCounts = computed(() => KIND_LIST.map(kind => ({
  ...kind,
  count: devices.filter(device => device.kind === kind.value).length,
})))

const filtered = computed(() => filterDevices(devices, state))

/**
 * A query containing nothing the index spells exactly is a guess, not a match.
 * Say so, so an approximate result is never read as a confirmed device.
 */
const approximate = computed(() => {
  const tokens = state.q.toLowerCase().match(/[a-z]{4,}/g) ?? []
  return tokens.length > 0 && filtered.value.length > 0
    && filtered.value.every(entry => explainMatch(entry, state.q).fuzzy)
})

/** The filter chips shown for the facets that are actually set. */
const active = computed(() => [
  state.brand && { key: 'brand', label: `Brand: ${state.brand}` },
  state.status && { key: 'status', label: `Status: ${state.status}` },
  state.kind && { key: 'kind', label: KIND_UI[state.kind as keyof typeof KIND_UI]?.label },
  state.method && { key: 'method', label: `Method: ${state.method}` },
  state.sort && { key: 'sort', label: `Sort: ${state.sort}` },
].filter(Boolean) as { key: keyof typeof state; label: string }[])

const clear = (key: string): void => { state[key as keyof typeof state] = '' }
const clearAll = (): void => { for (const key of Object.keys(state) as (keyof typeof state)[]) state[key] = '' }

const ADB_COMMANDS = [
  'adb shell \'for p in ro.product.model ro.product.device ro.build.display.id ro.build.version.release ro.build.version.security_patch ro.vendor.build.version.release; do echo "$p=$(getprop $p)"; done; echo "uname -r=$(uname -r)"; echo "PAGE_SIZE=$(getconf PAGE_SIZE)"\'',
]

async function copyCommand(command: string): Promise<void> {
  copied.value = ''
  await navigator.clipboard.writeText(command).then(() => { copied.value = command }, () => undefined)
}

const diagMatches = computed(() => {
  const diag = diagResult.value
  if (!diag) return []
  return devices
    .map(entry => ({ entry, score: matchScore(entry, diag) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
})

/** The diagnostics that were actually found, in display order. */
const diagFields = computed(() => {
  const diag = diagResult.value
  if (!diag) return []
  return Object.entries(DIAGNOSTICS)
    .map(([field, { label }]) => ({ label, value: diag[field as keyof Diagnostics] }))
    .filter(({ value }) => value)
})

const runDiagnostics = (): void => { diagResult.value = parseDiagnostics(diagText.value) }

/**
 * Jump from a diagnostics match to that device's finder card: search its name,
 * close the helper, scroll the card into view and ring it until the reader
 * clears the search. The card ids are the loader's URL-safe slugs.
 */
async function reveal(entry: DeviceEntry): Promise<void> {
  // Clear the other facets first, or a kind/brand filter could hide the card.
  state.brand = ''
  state.status = ''
  state.kind = ''
  state.method = ''
  state.sort = ''
  state.q = entry.name
  highlightId.value = entry.id
  diagOpen.value = false
  await nextTick()
  document.querySelector(`[data-device-id="${entry.id}"]`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(() => { if (highlightId.value === entry.id) highlightId.value = '' }, 8000)
}

const onDiagToggle = (event: Event): void => {
  diagOpen.value = (event.target as HTMLDetailsElement).open
}

/** Open the ADB helper from the controls row and bring it into view. */
async function toggleDiag(): Promise<void> {
  diagOpen.value = !diagOpen.value
  if (!diagOpen.value) return
  await nextTick()
  document.getElementById('identify-device')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

/** Only the first `limit` results are rendered; facets reset the limit. */
const visible = computed(() => filtered.value.slice(0, limit.value))
watch(state, () => { limit.value = 24 })

/** A card field plus whether the current query hits it. */
interface CardField {
  label: string
  html: string
  matched: boolean
}

/** Everything a card needs that is derived from the query, computed once per card. */
interface CardView {
  device: DeviceEntry
  /** Model numbers and codenames as plain text; '' when the row carries none. */
  model: string
  loader: string
  /** The loader project's own URL, '' when the row links none. */
  loaderUrl: string
  reasons: ReturnType<typeof explainMatch>['reasons']
  fuzzy: boolean
  /** Fields shown open: every field, or only the ones the query hits. */
  shownFields: CardField[]
  /** Fields folded away while searching: only the ones the query does not hit. */
  foldedFields: CardField[]
}

const visibleCards = computed<CardView[]>(() => {
  const tokens = searchTokens(state.q)
  const searching = tokens.length > 0
  const hit = (html: string): boolean => {
    const folded = normalize(plainText(html))
    return tokens.some(token => folded.includes(token) || (token.length >= 4 && folded.replaceAll(' ', '').includes(token)))
  }
  return visible.value.map(device => {
    // The model column is not repeated as a field: the identity strip at the
    // top of the card is that field, set large where the eye lands first.
    const fields = device.columns
      .filter(column => !isModelColumn(column.label))
      .map(column => ({ label: column.label, html: column.html, matched: hit(column.html) }))
    const match = explainMatch(device, state.q)
    return {
      device,
      model: modelOf(device),
      loader: loaderLabel(device),
      loaderUrl: device.loaderUrl,
      reasons: match.reasons,
      fuzzy: match.fuzzy,
      shownFields: searching ? fields.filter(field => field.matched) : fields,
      foldedFields: searching ? fields.filter(field => !field.matched) : [],
    }
  })
})

/** The highlighted card (jumping from diagnostics), only while it is still shown. */
const isHighlighted = (id: string): boolean => highlightId.value === id

/** Brands with the most rows, offered as one-tap searches when nothing matches. */
const topBrands = computed(() => {
  const counts = new Map<string, number>()
  for (const device of devices) counts.set(device.brand, (counts.get(device.brand) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([brand]) => brand)
})
</script>

<template>
  <div class="explorer">
    <div class="explorer-controls">
      <label class="explorer-search">
        <span>Search devices <kbd class="hotkey" aria-hidden="true">/</kbd></span>
        <span class="search-field">
          <svg class="search-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            ref="searchInput"
            v-model="state.q"
            type="search"
            placeholder="Try SM-S928B, a codename, 6.6.98 or GhostLock"
            autocomplete="off"
            enterkeyhint="search"
            aria-describedby="device-search-hint"
            @input="highlightId = ''"
            @keydown.esc="state.q = ''"
          >
          <button
            v-if="state.q"
            type="button"
            class="search-clear"
            aria-label="Clear search"
            @click="state.q = ''"
          >
            <span aria-hidden="true">×</span>
          </button>
        </span>
      </label>
      <FacetSelect
        v-for="facet in FACETS"
        :key="facet.key"
        :model-value="state[facet.key]"
        :label="facet.label"
        :empty="facet.empty"
        :options="facet.options"
        @update:model-value="state[facet.key] = $event"
      />
      <div class="kind-quick" role="group" aria-label="Filter by evidence level">
        <span class="kind-quick-label">Evidence:</span>
        <button
          type="button"
          class="kind-chip"
          :aria-pressed="!state.kind"
          @click="state.kind = ''"
        >
          All <span class="kind-count">{{ devices.length }}</span>
        </button>
        <button
          v-for="kind in kindCounts"
          :key="kind.value"
          type="button"
          class="kind-chip"
          :data-kind="kind.value"
          :aria-pressed="state.kind === kind.value"
          @click="state.kind = state.kind === kind.value ? '' : kind.value"
        >
          {{ kind.label }} <span class="kind-count">{{ kind.count }}</span>
        </button>
        <button type="button" class="kind-chip kind-chip-adb" @click="toggleDiag">
          Don’t know your model? Identify it with ADB <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
    <p id="device-search-hint" class="search-hint">
      Search matches brand, model, codename, build, kernel, page size, loader and CVE text — matching
      words are highlighted on each card. Filters are stored in the URL, so results can be shared.
    </p>
    <FilterChips :active="active" @remove="clear" @clear="clearAll" />

    <details id="identify-device" class="device-helper" :open="diagOpen" @toggle="onDiagToggle">
      <summary>
        <strong>Identify your device (ADB helper)</strong>
        <span>— paste your phone’s output and we compare it against known entries</span>
      </summary>
      <p>
        Run this command on a computer connected to your phone, then paste the output below.
        The parser runs entirely in your browser — nothing is uploaded or stored, and you do not
        need to share serial numbers or IMEIs.
      </p>
      <ul class="adb-commands">
        <li v-for="command in ADB_COMMANDS" :key="command">
          <code>{{ command }}</code>
          <button type="button" class="copy-btn" @click="copyCommand(command)">
            {{ copied === command ? 'Copied ✓' : 'Copy' }}
          </button>
        </li>
      </ul>
      <label for="diag-input">Paste diagnostic output</label>
      <textarea
        id="diag-input"
        v-model="diagText"
        rows="6"
        placeholder="Paste the output of the command above…"
      ></textarea>
      <button type="button" class="show-more" @click="runDiagnostics">Compare against known entries</button>
      <div v-if="diagResult" class="diag-result" aria-live="polite">
        <dl>
          <div v-for="field in diagFields" :key="field.label">
            <dt>{{ field.label }}</dt>
            <dd><code>{{ field.value }}</code></dd>
          </div>
        </dl>
        <p v-if="diagMatches.length">
          <strong>Closest known entries:</strong> a kernel match alone is not proof of compatibility —
          confirm the exact model and build before proceeding.
        </p>
        <ul v-if="diagMatches.length" class="diag-matches">
          <li v-for="(item, index) in diagMatches" :key="item.entry.id" class="diag-match">
            <span class="diag-rank" aria-hidden="true">{{ index + 1 }}</span>
            <div class="diag-match-main">
              <a :href="item.entry.page + '#compatibility-notes'">{{ item.entry.name }}</a>
              <span class="diag-match-meta">{{ item.entry.brand }} · {{ item.entry.status }}</span>
              <span v-if="modelOf(item.entry) || item.entry.kernel" class="diag-match-id">
                <code v-if="modelOf(item.entry)">{{ modelOf(item.entry) }}</code>
                <code v-if="item.entry.kernel">{{ item.entry.kernel }}</code>
                <a
                  v-if="loaderLabel(item.entry) && item.entry.loaderUrl"
                  class="diag-loader-link"
                  :href="item.entry.loaderUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`Open the ${loaderLabel(item.entry)} loader project (external site)`"
                ><code>{{ loaderLabel(item.entry) }} ↗</code></a>
                <code v-else-if="loaderLabel(item.entry)">{{ loaderLabel(item.entry) }}</code>
              </span>
            </div>
            <span v-if="item.score >= 4" class="match-exact">exact kernel match</span>
            <span v-else class="match-partial">partial match — inconclusive</span>
            <button type="button" class="copy-btn diag-show" @click="reveal(item.entry)">
              Show card <span aria-hidden="true">↑</span>
            </button>
          </li>
        </ul>
        <p v-else>No known entry matches the pasted values. That is inconclusive, not proof of incompatibility.</p>
      </div>
    </details>

    <p class="result-count" role="status" aria-live="polite">
      {{ filtered.length }} {{ approximate ? 'possible' : 'matching' }} {{ filtered.length === 1 ? 'entry' : 'entries' }}
      <span v-if="state.q.trim()">for <strong>“{{ state.q.trim() }}”</strong></span>
      <span v-if="filtered.length > limit">· showing the first {{ limit }}</span>
      <span v-if="approximate">· Nothing matches “{{ state.q.trim() }}” exactly. These are close spellings only — confirm the model and build.</span>
      <span v-else>· Match the exact build before proceeding.</span>
    </p>
    <div class="device-grid">
      <article
        v-for="(card, index) in visibleCards"
        :key="card.device.id"
        class="device-card"
        :data-kind="card.device.kind"
        :data-rank="state.q.trim() && index < 3 ? index + 1 : undefined"
        :data-highlighted="isHighlighted(card.device.id) || undefined"
        :data-device-id="card.device.id"
      >
        <div v-if="state.q.trim()" class="card-ribbon">
          <span v-if="index === 0" class="rank-badge rank-best">★ Best match</span>
          <span v-else-if="index < 3" class="rank-badge">#{{ index + 1 }} match</span>
          <span v-if="card.fuzzy" class="rank-badge rank-fuzzy">Close spelling only</span>
        </div>
        <div class="card-top">
          <span class="eyebrow">{{ card.device.brand }}</span>
          <span class="status-label" :data-provenance="card.device.kind">
            <span aria-hidden="true">{{ statusIcon(card.device.status) }}</span> {{ card.device.status }}
          </span>
        </div>
        <h3 v-html="highlightHtml(escapeHtml(card.device.name), state.q)"></h3>
        <p class="provenance-note">
          <span class="kind-tag" :data-kind="card.device.kind">{{ KIND_UI[card.device.kind].label }}</span>
        </p>
        <p v-if="card.reasons.length" class="match-reasons" aria-label="Why this card matched your search">
          <span class="match-reasons-title">Matched:</span>
          <template v-for="reason in card.reasons" :key="reason.label + reason.value">
            <a
              v-if="reason.label === 'Loader match' && card.loaderUrl"
              class="match-chip match-chip-link"
              :href="card.loaderUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`Open the ${reason.value} loader project (external site)`"
            >
              ✓ {{ reason.label }}<template v-if="reason.value"> · {{ reason.value }}</template> <span aria-hidden="true">↗</span>
            </a>
            <span v-else class="match-chip">
              ✓ {{ reason.label }}<template v-if="reason.value"> · {{ reason.value }}</template>
            </span>
          </template>
        </p>
        <div class="identity-strip" aria-label="Model, kernel and loader at a glance">
          <div
            v-if="card.model"
            class="identity-box identity-model"
            :data-matched="card.reasons.some(reason => reason.label === 'Model match') || undefined"
          >
            <span>Model / codename</span>
            <div v-html="highlightHtml(escapeHtml(card.model), state.q)"></div>
          </div>
          <div
            v-if="card.device.kernel"
            class="identity-box"
            :data-matched="card.reasons.some(reason => reason.label === 'Kernel match') || undefined"
          >
            <span>Kernel (<code>uname -r</code>)</span>
            <div v-html="highlightHtml(escapeHtml(card.device.kernel), state.q)"></div>
          </div>
          <a
            v-if="card.loader && card.loaderUrl"
            class="identity-box identity-loader-link"
            :href="card.loaderUrl"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`Open the ${card.loader} loader project (external site)`"
            :data-matched="card.reasons.some(reason => reason.label === 'Loader match') || undefined"
          >
            <span>Loader <span class="identity-open" aria-hidden="true">↗ open</span></span>
            <div v-html="highlightHtml(escapeHtml(card.loader), state.q)"></div>
            <small class="identity-loader-cta">Get the loader <span aria-hidden="true">↗</span></small>
          </a>
          <div
            v-else-if="card.loader"
            class="identity-box"
            :data-matched="card.reasons.some(reason => reason.label === 'Loader match') || undefined"
          >
            <span>Loader</span>
            <div v-html="highlightHtml(escapeHtml(card.loader), state.q)"></div>
          </div>
        </div>
        <div
          v-for="field in card.shownFields"
          :key="field.label"
          class="device-field"
          :data-matched="field.matched || undefined"
        >
          <span>{{ field.label }}</span>
          <div v-html="highlightHtml(field.html, state.q)"></div>
        </div>
        <details v-if="card.foldedFields.length" class="card-details">
          <summary>
            {{ card.foldedFields.length }} more {{ card.foldedFields.length === 1 ? 'field' : 'fields' }} — build and kernel details
          </summary>
          <div
            v-for="field in card.foldedFields"
            :key="field.label"
            class="device-field"
          >
            <span>{{ field.label }}</span>
            <div v-html="highlightHtml(field.html, state.q)"></div>
          </div>
        </details>
        <div class="card-actions">
          <a
            v-if="card.loaderUrl"
            class="card-loader-link"
            :href="card.loaderUrl"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`Open the ${card.loader} loader project (external site)`"
          >
            <span class="card-loader-link-main">
              <span aria-hidden="true">↗</span> Open loader<template v-if="card.loader"> — {{ card.loader }}</template>
            </span>
            <small>upstream project</small>
          </a>
          <a :href="card.device.page + '#compatibility-notes'" class="card-link">
            Brand notes and sources <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>
    </div>
    <div v-if="!filtered.length" class="empty-state">
      <p v-if="state.q.trim() && !active.length"><strong>Nothing matches “{{ state.q.trim() }}”, even approximately.</strong>
        Try the model number from <code>adb shell getprop ro.product.model</code>, a kernel string, or a brand name.</p>
      <p v-else><strong>No exact match found.</strong> Try a shorter model or kernel string, or clear the filters below.</p>
      <p>No result does not prove a device is unsupported — it only means this index has no record matching your query.</p>
      <p class="empty-suggestions">
        <span>Browse a brand instead:</span>
        <button
          v-for="brand in topBrands"
          :key="brand"
          type="button"
          class="filter-chip"
          @click="state.brand = brand"
        >
          {{ brand }}
        </button>
      </p>
      <button type="button" class="show-more" @click="clearAll">Clear all filters</button>
    </div>
    <button v-if="filtered.length > limit" type="button" class="show-more show-more-results" @click="limit += 24">
      Show more entries ({{ filtered.length - limit }} remaining)
    </button>
  </div>
</template>
