<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Install prompt for the home page. Offline and update notices live in
// PwaNotices.vue so the service worker is registered only once.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
const isIOS = ref(false)
const isStandalone = ref(false)
const showIOSHint = ref(false)

function onBeforeInstall(event: Event) {
  event.preventDefault()
  deferredPrompt.value = event as BeforeInstallPromptEvent
}
function onInstalled() {
  isInstalled.value = true
  deferredPrompt.value = null
}

onMounted(() => {
  const nav = window.navigator as Navigator & { standalone?: boolean }
  isStandalone.value = nav.standalone === true
    || window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
  isIOS.value = /iphone|ipad|ipod/i.test(nav.userAgent)
    || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)
  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  window.addEventListener('appinstalled', onInstalled)
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  window.removeEventListener('appinstalled', onInstalled)
})

async function install() {
  const prompt = deferredPrompt.value
  if (!prompt) return
  await prompt.prompt()
  const { outcome } = await prompt.userChoice
  deferredPrompt.value = null
  if (outcome === 'accepted') isInstalled.value = true
}
</script>
<template>
  <div v-if="!isStandalone && (deferredPrompt || isIOS)" class="pwa-status">
    <div v-if="deferredPrompt && !isInstalled" class="pwa-install">
      <button type="button" class="pwa-action pwa-install-btn" @click="install">
        <span aria-hidden="true">⤓</span> Install app for offline use
      </button>
    </div>
    <div v-else-if="isIOS" class="pwa-ios">
      <button type="button" class="pwa-action" :aria-expanded="showIOSHint" aria-controls="pwa-ios-hint" @click="showIOSHint = !showIOSHint">
        Install on iPhone or iPad
      </button>
      <p v-show="showIOSHint" id="pwa-ios-hint">
        In Safari, tap the Share button, then choose <strong>Add to Home Screen</strong>.
        The site then opens as a standalone app and visited pages work offline.
      </p>
    </div>
  </div>
</template>
