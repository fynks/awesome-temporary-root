<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { data as entries } from '../../data/modules.data'
import { filterModules } from '../filters'
const query = ref('')
const category = ref('')
const status = ref('')
const kind = ref('')
const limit = ref(30)
const categories = [...new Set(entries.map(e => e.category))].sort()
const statuses = [...new Set(entries.map(e => e.status))].sort()
const filtered = computed(() => filterModules(entries, query.value, category.value, status.value, kind.value))
watch([query, category, status, kind], () => { limit.value = 30 })
</script>
<template>
  <div class="explorer">
    <div class="explorer-controls module-controls">
      <label class="explorer-search">Search modules and apps<input v-model="query" type="search" placeholder="Name, category or note"></label>
      <label>Type<select v-model="kind"><option value="">All types</option><option>Module</option><option>App</option><option>Not recommended</option></select></label>
      <label>Category<select v-model="category"><option value="">All categories</option><option v-for="c in categories" :key="c">{{ c }}</option></select></label>
      <label>Status<select v-model="status"><option value="">All statuses</option><option v-for="s in statuses" :key="s">{{ s }}</option></select></label>
    </div>
    <p class="result-count" role="status">{{ filtered.length }} matching entries <span>· Reports are not a guarantee for your device.</span></p>
    <div class="module-list"><article v-for="(entry, i) in filtered.slice(0, limit)" :key="i" class="module-row">
      <div><strong v-html="entry.name"></strong><div class="module-meta">{{ entry.kind }} · {{ entry.category }}</div></div>
      <span class="status-label">{{ entry.status }}</span>
      <div v-if="entry.notes && entry.status === 'Not recommended'" class="module-warning" v-html="entry.notes"></div>
      <details v-else-if="entry.notes"><summary>Compatibility notes</summary><div v-html="entry.notes"></div></details>
    </article></div>
    <p v-if="!filtered.length" class="empty-state">No matching entries. Try another search or filter.</p>
    <button v-if="filtered.length > limit" class="show-more" @click="limit += 30">Show more entries</button>
  </div>
</template>
