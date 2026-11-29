<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { data as devices } from '../../data/devices.data'
import { filterDevices } from '../filters'

const query = ref('')
const brand = ref('')
const status = ref('')
const limit = ref(24)
onMounted(() => { query.value = new URLSearchParams(window.location.search).get('q') || '' })
const brands = [...new Set(devices.map(d => d.brand))].sort()
const statuses = [...new Set(devices.flatMap(d => d.status.split(' · ')))].sort()
const filtered = computed(() => filterDevices(devices, query.value, brand.value, status.value))
watch([query, brand, status], () => { limit.value = 24 })
</script>
<template>
  <div class="explorer">
    <div class="explorer-controls">
      <label class="explorer-search">Search devices<input v-model="query" type="search" placeholder="Model, codename, kernel, tool or Android version" autocomplete="off"></label>
      <label>Brand<select v-model="brand"><option value="">All brands</option><option v-for="item in brands" :key="item">{{ item }}</option></select></label>
      <label>Status<select v-model="status"><option value="">All statuses</option><option v-for="item in statuses" :key="item">{{ item }}</option></select></label>
    </div>
    <p class="result-count" role="status">{{ filtered.length }} matching entries <span>· Match the exact build before proceeding.</span></p>
    <div class="device-grid">
      <article v-for="(device, i) in filtered.slice(0, limit)" :key="device.page + i" class="device-card">
        <div class="card-top"><span class="eyebrow">{{ device.brand }}</span><span class="status-label">{{ device.status }}</span></div>
        <h3>{{ device.name }}</h3>
        <div v-for="column in device.columns" :key="column.label" class="device-field"><span>{{ column.label }}</span><div v-html="column.html"></div></div>
        <a :href="device.page + '#compatibility-notes'" class="card-link">Brand notes and sources <span aria-hidden="true">↗</span></a>
      </article>
    </div>
    <p v-if="!filtered.length" class="empty-state">No matching entries. Try a shorter model or kernel string, or browse the brand pages below. No result does not prove a device is unsupported.</p>
    <button v-if="filtered.length > limit" class="show-more" @click="limit += 24">Show more entries</button>
  </div>
</template>
