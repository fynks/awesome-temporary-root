<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { data as devices } from '../../data/devices.data.ts'
import {
  filterDevices,
  KIND_UI,
  matchScore,
  DIAGNOSTICS,
  KIND_LIST,
  isApproximate,
  statusIcon,
  methodOf,
  parseDiagnostics,
  SORT_LIST,
  type DeviceKind,
  type Diagnostics,
} from '../filters.ts'
import FacetSelect from './FacetSelect.vue'
import { useUrlState } from './useUrlState.ts'

const state = useUrlState(['q', 'brand', 'status', 'kind', 'method', 'sort'])
const limit = ref(24)
const diagText = ref('')
const diagResult = ref<Diagnostics | null>(null)
const copied = ref('')

/** A dropdown facet: the state key it edits and the options it offers. */
interface Facet {
  key: 'brand' | 'status' | 'kind' | 'method' | 'sort'
  label: string
  empty: string
  options: readonly { value: string; label: string }[]
}

const values = (items: readonly string[]): { value: string; label: string }[] =>
  [...new Set(items)].sort().map(value => ({ value, label: value }))

/** Every dropdown facet, in one place. */
const FACETS: Facet[] = [
  { key: 'brand', label: 'Brand', empty: 'All brands', options: values(devices.map(device => device.brand)) },
  { key: 'status', label: 'Status', empty: 'All statuses', options: values(devices.flatMap(device => device.statuses)) },
  { key: 'kind', label: 'Evidence', empty: 'All evidence levels', options: KIND_LIST },
  { key: 'method', label: 'Method', empty: 'All methods', options: values(devices.map(methodOf).filter(method => method !== undefined)) },
  { key: 'sort', label: 'Sort', empty: 'Default order', options: SORT_LIST },
]

const filtered = computed(() => filterDevices(devices, state))

/**
 * A query containing nothing the index spells exactly is a guess, not a match.
 * Say so, so an approximate result is never read as a confirmed device.
 */
const approximate = computed(() => {
  const tokens = state.q.toLowerCase().match(/[a-z]{4,}/g) ?? []
  return tokens.length > 0 && filtered.value.length > 0
    && filtered.value.every(entry => isApproximate(tokens, entry))
})

/** The filter chips shown for the facets that are actually set. */
const active = computed(() => [
  state.brand && { key: 'brand', label: `Brand: ${state.brand}` },
  state.status && { key: 'status', label: `Status: ${state.status}` },
  state.kind && { key: 'kind', label: KIND_UI[state.kind as DeviceKind]?.label },
  state.method && { key: 'method', label: `Method: ${state.method}` },
  state.sort && { key: 'sort', label: `Sort: ${state.sort}` },
].filter(Boolean) as { key: keyof typeof state; label: string }[])

const clear = (key: keyof typeof state): void => { state[key] = '' }
const clearAll = (): void => { for (const key of Object.keys(state) as (keyof typeof state)[]) state[key] = '' }

const ADB_COMMANDS = [
  'adb shell getprop ro.product.model',
  'adb shell getprop ro.product.device',
  'adb shell getprop ro.build.display.id',
  'adb shell getprop ro.build.version.release',
  'adb shell getprop ro.build.version.security_patch',
  'adb shell getprop ro.vendor.build.version.release',
  'adb shell uname -r',
  'adb shell getconf PAGE_SIZE',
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

/** Only the first `limit` results are rendered; facets reset the limit. */
const visible = computed(() => filtered.value.slice(0, limit.value))
watch(state, () => { limit.value = 24 })
</script>

<template>
  <div class="explorer">
    <div class="explorer-controls">
      <label class="explorer-search">
        Search devices
        <input
          v-model="state.q"
          type="search"
          placeholder="Model, codename, kernel, tool or Android version"
          autocomplete="off"
          aria-describedby="device-search-hint"
        >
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
    </div>
    <p id="device-search-hint" class="search-hint">
      Search matches brand, model, codename, build, kernel, page size, loader and CVE text.
      Filters are stored in the URL, so results can be shared and the back button works.
    </p>
    <div v-if="active.length" class="active-filters" aria-label="Active filters">
      <span>Active filters:</span>
      <button
        v-for="filter in active"
        :key="filter.key"
        type="button"
        class="filter-chip"
        :aria-label="`Remove filter ${filter.label}`"
        @click="clear(filter.key)"
      >
        {{ filter.label }} <span aria-hidden="true">×</span>
      </button>
      <button type="button" class="filter-chip filter-chip-clear" @click="clearAll">Clear all</button>
    </div>
    <p class="result-count" role="status" aria-live="polite">
      {{ filtered.length }} {{ approximate ? 'possible' : 'matching' }} {{ filtered.length === 1 ? 'entry' : 'entries' }}
      <span v-if="approximate">· Nothing matches “{{ state.q.trim() }}” exactly. These are close spellings only — confirm the model and build.</span>
      <span v-else>· Match the exact build before proceeding.</span>
    </p>
    <div class="device-grid">
      <article v-for="device in visible" :key="device.id" class="device-card">
        <div class="card-top">
          <span class="eyebrow">{{ device.brand }}</span>
          <span class="status-label" :data-provenance="device.kind">
            <span aria-hidden="true">{{ statusIcon(device.status) }}</span> {{ device.status }}
          </span>
        </div>
        <h3>{{ device.name }}</h3>
        <p class="provenance-note">{{ KIND_UI[device.kind].label }}</p>
        <div v-for="column in device.columns" :key="column.label" class="device-field">
          <span>{{ column.label }}</span>
          <div v-html="column.html"></div>
        </div>
        <a :href="device.page + '#compatibility-notes'" class="card-link">
          Brand notes and sources <span aria-hidden="true">↗</span>
        </a>
      </article>
    </div>
    <div v-if="!filtered.length" class="empty-state">
      <p v-if="state.q.trim() && !active.length"><strong>Nothing matches “{{ state.q.trim() }}”, even approximately.</strong>
        Try the model number from <code>adb shell getprop ro.product.model</code>, a kernel string, or a brand name.</p>
      <p v-else><strong>No exact match found.</strong> Try a shorter model or kernel string, or clear the filters below.</p>
      <p>No result does not prove a device is unsupported — it only means this index has no record matching your query.</p>
      <button type="button" class="show-more" @click="clearAll">Clear all filters</button>
    </div>
    <button v-if="filtered.length > limit" type="button" class="show-more" @click="limit += 24">
      Show more entries ({{ filtered.length - limit }} remaining)
    </button>

    <details class="device-helper">
      <summary>Identify your device (ADB helper)</summary>
      <p>
        Run these commands on a computer connected to your phone, then paste the output below.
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
        placeholder="Paste the output of the commands above…"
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
          <li v-for="item in diagMatches" :key="item.entry.id">
            <a :href="item.entry.page + '#compatibility-notes'">{{ item.entry.name }}</a>
            <span>({{ item.entry.brand }}, {{ item.entry.status }})</span>
            <span v-if="item.score >= 4" class="match-exact">exact kernel match</span>
            <span v-else class="match-partial">partial match — inconclusive</span>
          </li>
        </ul>
        <p v-else>No known entry matches the pasted values. That is inconclusive, not proof of incompatibility.</p>
      </div>
    </details>
  </div>
</template>
