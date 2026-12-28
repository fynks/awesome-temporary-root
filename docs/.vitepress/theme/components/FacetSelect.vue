<script setup lang="ts">
/**
 * One dropdown facet. `empty` is the label of the "any" option, which clears
 * the facet; every other option carries its own display label.
 */
defineProps<{
  label: string
  modelValue: string
  empty: string
  options: readonly { value: string; label: string }[]
}>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <label class="explorer-facet">
    {{ label }}
    <select :value="modelValue" @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)">
      <option value="">{{ empty }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
  </label>
</template>
