<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { data as devices } from '../../data/devices.data'
import {
  buildQueryState,
  filterDevices,
  matchScore,
  METHODS,
  parseDiagnostics,
  parseQueryState,
  PROVENANCE_LABELS,
  provenanceOf,
} from '../filters'

const query = ref('')
const brand = ref('')
const status = ref('')
const provenance = ref('')
const method = ref('')
const sort = ref('')
const limit = ref(24)
const diagText = ref('')
const diagResult = ref<ReturnType<typeof parseDiagnostics> | null>(null)
const copied = ref('')

const brands = [...new Set(devices.map(d => d.brand))].sort()
const statuses = [...new Set(devices.flatMap(d => d.statuses))].sort()
const methods = [...new Set(devices.map(d => d.loader ? METHODS.find(m => d.loader.toLowerCase().includes(m.toLowerCase())) ?? 'Other' : 'Other'))].sort()

const filtered = computed(() => filterDevices(devices, query.value, brand.value, status.value, {
  provenance: provenance.value,
  method: method.value,
  sort: sort.value,
}))

const activeFilters = computed(() => [
  brand.value && { key: 'brand', label: `Brand: ${brand.value}` },
  status.value && { key: 'status', label: `Status: ${status.value}` },
  provenance.value && { key: 'provenance', label: PROVENANCE_LABELS[provenance.value as keyof typeof PROVENANCE_LABELS] },
  method.value && { key: 'method', label: `Method: ${method.value}` },
  sort.value && { key: 'sort', label: `Sort: ${sort.value}` },
].filter(Boolean) as { key: string; label: string }[])

function clearFilter(key: string) {
  if (key === 'brand') brand.value = ''
  if (key === 'status') status.value = ''
  if (key === 'provenance') provenance.value = ''
  if (key === 'method') method.value = ''
  if (key === 'sort') sort.value = ''
}

function clearAll() {
  query.value = ''
  brand.value = ''
  status.value = ''
  provenance.value = ''
  method.value = ''
  sort.value = ''
}

function applyState(state: Record<string, string>) {
  query.value = state.q ?? ''
  brand.value = state.brand ?? ''
  status.value = state.status ?? ''
  provenance.value = state.provenance ?? ''
  method.value = state.method ?? ''
  sort.value = state.sort ?? ''
}

function syncUrl() {
  if (typeof window === 'undefined') return
  const qs = buildQueryState({
    q: query.value.trim(),
    brand: brand.value,
    status: status.value,
    provenance: provenance.value,
    method: method.value,
    sort: sort.value,
  })
  window.history.replaceState(null, '', `${window.location.pathname}${qs}${window.location.hash}`)
}

function onPopState() {
  applyState(parseQueryState(window.location.search))
}

onMounted(() => {
  applyState(parseQueryState(window.location.search))
  window.addEventListener('popstate', onPopState)
})
onUnmounted(() => {
  if (typeof window !== 'undefined') window.removeEventListener('popstate', onPopState)
})

watch([query, brand, status, provenance, method, sort], () => {
  limit.value = 24
  syncUrl()
})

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

async function copyCommand(cmd: string) {
  copied.value = ''
  try {
    await navigator.clipboard.writeText(cmd)
    copied.value = cmd
  } catch {
    copied.value = ''
  }
}

const diagMatches = computed(() => {
  if (!diagResult.value) return []
  return devices
    .map(entry => ({ entry, score: matchScore(entry, diagResult.value!) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
})

function runDiagnostics() {
  diagResult.value = parseDiagnostics(diagText.value)
}

function statusIcon(statusText: string): string {
  if (statusText.includes('Maintainer Verified')) return '✓'
  if (statusText.includes('Tested')) return '✓'
  if (statusText.includes('User Reported')) return '◐'
  if (statusText.includes('Experimental')) return '⚠'
  if (statusText.includes('Upstream profile') || statusText.includes('Unverified')) return '○'
  if (statusText.includes('Not supported')) return '✕'
  return '·'
}
</script>
<template>
  <div class="explorer">
    <div class="explorer-controls">
      <label class="explorer-search">
        Search devices
        <input
          v-model="query"
          type="search"
          placeholder="Model, codename, kernel, tool or Android version"
          autocomplete="off"
          aria-describedby="device-search-hint"
        >
      </label>
      <label>
        Brand
        <select v-model="brand">
          <option value="">All brands</option>
          <option v-for="item in brands" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>
        Status
        <select v-model="status">
          <option value="">All statuses</option>
          <option v-for="item in statuses" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>
        Evidence
        <select v-model="provenance">
          <option value="">All evidence levels</option>
          <option value="hardware">Hardware-tested</option>
          <option value="experimental">Experimental</option>
          <option value="profile">Profile only</option>
          <option value="failed">Not supported</option>
        </select>
      </label>
      <label>
        Method
        <select v-model="method">
          <option value="">All methods</option>
          <option v-for="item in methods" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>
        Sort
        <select v-model="sort">
          <option value="">Default order</option>
          <option value="name">Device name A–Z</option>
          <option value="brand">Brand A–Z</option>
          <option value="status">Status A–Z</option>
        </select>
      </label>
    </div>
    <p id="device-search-hint" class="search-hint">
      Search matches brand, model, codename, build, kernel, page size, loader and CVE text.
      Filters are stored in the URL, so results can be shared and the back button works.
    </p>
    <div v-if="activeFilters.length" class="active-filters" aria-label="Active filters">
      <span>Active filters:</span>
      <button
        v-for="filter in activeFilters"
        :key="filter.key"
        type="button"
        class="filter-chip"
        :aria-label="`Remove filter ${filter.label}`"
        @click="clearFilter(filter.key)"
      >
        {{ filter.label }} <span aria-hidden="true">×</span>
      </button>
      <button type="button" class="filter-chip filter-chip-clear" @click="clearAll">Clear all</button>
    </div>
    <p class="result-count" role="status" aria-live="polite">
      {{ filtered.length }} matching {{ filtered.length === 1 ? 'entry' : 'entries' }}
      <span>· Match the exact build before proceeding.</span>
    </p>
    <div class="device-grid">
      <article v-for="device in filtered.slice(0, limit)" :key="device.id" class="device-card">
        <div class="card-top">
          <span class="eyebrow">{{ device.brand }}</span>
          <span class="status-label" :data-provenance="provenanceOf(device)">
            <span aria-hidden="true">{{ statusIcon(device.status) }}</span> {{ device.status }}
          </span>
        </div>
        <h3>{{ device.name }}</h3>
        <p class="provenance-note">{{ PROVENANCE_LABELS[provenanceOf(device)] }}</p>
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
      <p><strong>No exact match found.</strong> Try a shorter model or kernel string, or clear the filters below.</p>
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
        <li v-for="cmd in ADB_COMMANDS" :key="cmd">
          <code>{{ cmd }}</code>
          <button type="button" class="copy-btn" @click="copyCommand(cmd)">
            {{ copied === cmd ? 'Copied ✓' : 'Copy' }}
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
          <div v-if="diagResult.model"><dt>Model</dt><dd><code>{{ diagResult.model }}</code></dd></div>
          <div v-if="diagResult.device"><dt>Codename</dt><dd><code>{{ diagResult.device }}</code></dd></div>
          <div v-if="diagResult.build"><dt>Build</dt><dd><code>{{ diagResult.build }}</code></dd></div>
          <div v-if="diagResult.android"><dt>Android</dt><dd><code>{{ diagResult.android }}</code></dd></div>
          <div v-if="diagResult.patch"><dt>Security patch</dt><dd><code>{{ diagResult.patch }}</code></dd></div>
          <div v-if="diagResult.kernel"><dt>Kernel (`uname -r`)</dt><dd><code>{{ diagResult.kernel }}</code></dd></div>
          <div v-if="diagResult.pageSize"><dt>Page size</dt><dd><code>{{ diagResult.pageSize }}</code></dd></div>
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
