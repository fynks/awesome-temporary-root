import { onMounted, reactive, watch } from 'vue'
import { buildQueryState, parseQueryState } from '../filters'
import { useWindowEvents } from './useWindowEvents'

/** Explorer state, mirrored into the URL so results are shareable and the back button works. */
export function useUrlState<K extends string>(keys: readonly K[]): Record<string, string> {
  const state = reactive<Record<string, string>>(Object.fromEntries(keys.map(key => [key, ''])))
  const read = (): void => {
    const parsed = parseQueryState(window.location.search)
    for (const key of keys) state[key] = parsed[key] ?? ''
  }
  const write = (): void => {
    const query = buildQueryState(state)
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`)
  }

  onMounted(() => {
    read()
    // Only user edits are written back; reading the URL must not rewrite it.
    watch(state, write)
  })
  useWindowEvents({ popstate: read })

  return state
}
