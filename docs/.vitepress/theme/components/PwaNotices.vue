<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { useWindowEvents } from './useWindowEvents.ts'

// Site-wide PWA notices, mounted once in the layout. The service worker uses
// `registerType: 'prompt'`, so a new version never reloads the page on its
// own: the user decides when to reload.
const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW()
// The offline-ready toast fires on every visit once the service worker is
// cached, so honour a previous dismissal instead of re-showing it forever.
const OFFLINE_READY_KEY = 'atr-offline-ready-seen'
watch(offlineReady, (ready) => {
  if (!ready) return
  if (localStorage.getItem(OFFLINE_READY_KEY)) offlineReady.value = false
  else localStorage.setItem(OFFLINE_READY_KEY, '1')
})

const isOnline = ref(true)
const updating = ref(false)

onMounted(() => { isOnline.value = window.navigator.onLine })
useWindowEvents({ online: () => { isOnline.value = true }, offline: () => { isOnline.value = false } })

async function reload() {
  updating.value = true
  await updateServiceWorker(true)
}
</script>
<template>
  <div class="pwa-notices">
    <div aria-live="polite" aria-atomic="true">
      <p v-if="!isOnline" class="pwa-banner pwa-banner-offline">
        <span aria-hidden="true">⚠</span>
        <strong>You are offline.</strong> Pages you have visited remain available.
      </p>
      <p v-else-if="offlineReady" class="pwa-banner pwa-banner-ready">
        <span aria-hidden="true">✓</span>
        <strong>Offline ready.</strong> Visited pages and search now work without a connection.
        <button type="button" class="pwa-action" @click="offlineReady = false">Dismiss</button>
      </p>
    </div>
    <div aria-live="polite">
      <p v-if="needRefresh" class="pwa-banner pwa-banner-update">
        <span aria-hidden="true">↻</span>
        <strong>Update available.</strong> Reload when you are ready.
        <button type="button" class="pwa-action" :disabled="updating" @click="reload">
          {{ updating ? 'Reloading…' : 'Reload' }}
        </button>
        <button type="button" class="pwa-action" @click="needRefresh = false">Later</button>
      </p>
    </div>
  </div>
</template>
