import { onMounted, onUnmounted } from 'vue'

type Listeners = Readonly<Record<string, EventListener>>

/**
 * Bind window events for the lifetime of the component. The map is the single
 * place a component declares what it listens to, so nothing can be added
 * without also being removed.
 */
export function useWindowEvents(listeners: Listeners): void {
  const entries = Object.entries(listeners)
  onMounted(() => {
    for (const [type, handler] of entries) window.addEventListener(type, handler)
  })
  onUnmounted(() => {
    for (const [type, handler] of entries) window.removeEventListener(type, handler)
  })
}
