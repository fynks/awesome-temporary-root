<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

// Site-wide PWA notices, mounted once in the layout. The service worker uses
// `registerType: 'prompt'`, so a new version never reloads the page on its
// own: the user decides when to reload.
const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW()

const isOnline = ref(true)
const updating = ref(false)
const setOnline = () => { isOnline.value = true }
const setOffline = () => { isOnline.value = false }

onMounted(() => {
  isOnline.value = window.navigator.onLine
  window.addEventListener('online', setOnline)
  window.addEventListener('offline', setOffline)
})
onBeforeUnmount(() => {
  window.removeEventListener('online', setOnline)
  window.removeEventListener('offline', setOffline)
})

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
