<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { data as entries } from '../../data/modules.data.ts'
import { facetOptions, filterModules } from '../filters.ts'
import FacetSelect from './FacetSelect.vue'
import FilterChips from './FilterChips.vue'
import { useSearchHotkey } from './useSearchHotkey.ts'
import { useUrlState } from './useUrlState.ts'

const state = useUrlState(['q', 'category', 'status', 'kind'])
const limit = ref(30)
const searchInput = ref<HTMLInputElement | null>(null)
useSearchHotkey(searchInput)

/** A dropdown facet: the state key it edits and the options it offers. */
interface Facet {
  key: 'kind' | 'category' | 'status'
  label: string
  empty: string
  options: { value: string; label: string }[]
}

/** Every dropdown facet, in one place. */
const FACETS: Facet[] = [
  { key: 'kind', label: 'Type', empty: 'All types', options: facetOptions(entries.map(entry => entry.kind)) },
  { key: 'category', label: 'Category', empty: 'All categories', options: facetOptions(entries.map(entry => entry.category)) },
  { key: 'status', label: 'Status', empty: 'All statuses', options: facetOptions(entries.map(entry => entry.status)) },
]
const filtered = computed(() => filterModules(entries, state))
const visible = computed(() => filtered.value.slice(0, limit.value))

watch(state, () => { limit.value = 30 })
const clearAll = (): void => { for (const key of Object.keys(state) as (keyof typeof state)[]) state[key] = '' }
const clear = (key: string): void => { state[key as keyof typeof state] = '' }

/** The filter chips shown for the facets that are actually set. */
const active = computed(() => [
  state.kind && { key: 'kind', label: `Type: ${state.kind}` },
  state.category && { key: 'category', label: `Category: ${state.category}` },
  state.status && { key: 'status', label: `Status: ${state.status}` },
].filter(Boolean) as { key: keyof typeof state; label: string }[])
</script>

<template>
  <div class="explorer">
    <div class="explorer-controls module-controls">
      <label class="explorer-search">
        <span>Search modules and apps <kbd class="hotkey" aria-hidden="true">/</kbd></span>
        <input
          ref="searchInput"
          v-model="state.q"
          type="search"
          placeholder="Name, category or note"
          autocomplete="off"
          enterkeyhint="search"
          @keydown.esc="state.q = ''"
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
    <FilterChips :active="active" @remove="clear" @clear="clearAll" />
    <p class="result-count" role="status" aria-live="polite">
      {{ filtered.length }} matching {{ filtered.length === 1 ? 'entry' : 'entries' }}
      <span v-if="filtered.length > limit">· showing the first {{ limit }}</span>
      <span>· Reports are not a guarantee for your device.</span>
    </p>
    <div class="module-list">
      <article v-for="entry in visible" :key="entry.id" class="module-row">
        <div>
          <strong v-html="entry.name"></strong>
          <div class="module-meta">{{ entry.kind }} · {{ entry.category }}</div>
        </div>
        <span class="status-label" :data-status="entry.status">{{ entry.status }}</span>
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
