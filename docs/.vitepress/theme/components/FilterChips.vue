<script setup lang="ts">
/**
 * Removable chips for the facets that are set. Shared by both explorers so a
 * filter behaves the same wherever it appears.
 */
defineProps<{ active: readonly { key: string; label: string }[] }>()
defineEmits<{ remove: [key: string]; clear: [] }>()
</script>

<template>
  <div v-if="active.length" class="active-filters" role="group" aria-label="Active filters">
    <span>Active filters:</span>
    <button
      v-for="filter in active"
      :key="filter.key"
      type="button"
      class="filter-chip"
      :aria-label="`Remove filter ${filter.label}`"
      @click="$emit('remove', filter.key)"
    >
      {{ filter.label }} <span aria-hidden="true">×</span>
    </button>
    <button type="button" class="filter-chip filter-chip-clear" @click="$emit('clear')">Clear all</button>
  </div>
</template>
