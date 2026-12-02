<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { data as entries } from '../../data/modules.data'
import { buildQueryState, filterModules, parseQueryState } from '../filters'

const query = ref('')
const category = ref('')
const status = ref('')
const kind = ref('')
const limit = ref(30)

const categories = [...new Set(entries.map(e => e.category))].sort()
const statuses = [...new Set(entries.map(e => e.status))].sort()
const filtered = computed(() => filterModules(entries, query.value, category.value, status.value, kind.value))

function applyState(state: Record<string, string>) {
  query.value = state.q ?? ''
  category.value = state.category ?? ''
  status.value = state.status ?? ''
  kind.value = state.kind ?? ''
}

function syncUrl() {
  if (typeof window === 'undefined') return
  const qs = buildQueryState({
    q: query.value.trim(),
    category: category.value,
    status: status.value,
    kind: kind.value,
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

watch([query, category, status, kind], () => {
  limit.value = 30
  syncUrl()
})

function clearAll() {
  query.value = ''
  category.value = ''
  status.value = ''
  kind.value = ''
}
</script>
<template>
  <div class="explorer">
    <div class="explorer-controls module-controls">
      <label class="explorer-search">
        Search modules and apps
        <input v-model="query" type="search" placeholder="Name, category or note" autocomplete="off">
      </label>
      <label>
        Type
        <select v-model="kind">
          <option value="">All types</option>
          <option>Module</option>
          <option>App</option>
          <option>Not recommended</option>
        </select>
      </label>
      <label>
        Category
        <select v-model="category">
          <option value="">All categories</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label>
        Status
        <select v-model="status">
          <option value="">All statuses</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
      </label>
    </div>
    <p class="result-count" role="status" aria-live="polite">
      {{ filtered.length }} matching {{ filtered.length === 1 ? 'entry' : 'entries' }}
      <span>· Reports are not a guarantee for your device.</span>
    </p>
    <div class="module-list">
      <article v-for="entry in filtered.slice(0, limit)" :key="entry.id" class="module-row">
        <div>
          <strong v-html="entry.name"></strong>
          <div class="module-meta">{{ entry.kind }} · {{ entry.category }}</div>
        </div>
        <span class="status-label">{{ entry.status }}</span>
        <div v-if="entry.notes && entry.status === 'Not recommended'" class="module-warning" v-html="entry.notes"></div>
        <details v-else-if="entry.notes">
          <summary>Compatibility notes</summary>
          <div v-html="entry.notes"></div>
        </details>
      </article>
    </div>
    <div v-if="!filtered.length" class="empty-state">
      <p><strong>No matching entries.</strong> Try another search or filter.</p>
      <button type="button" class="show-more" @click="clearAll">Clear all filters</button>
    </div>
    <button v-if="filtered.length > limit" type="button" class="show-more" @click="limit += 30">
      Show more entries ({{ filtered.length - limit }} remaining)
    </button>
  </div>
</template>
