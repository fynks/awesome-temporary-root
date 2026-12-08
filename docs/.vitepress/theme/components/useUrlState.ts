import { onMounted, reactive, watch } from 'vue'
import { buildQueryState, parseQueryState } from '../filters.ts'
import { useWindowEvents } from './useWindowEvents.ts'

/** Explorer state, mirrored into the URL so results are shareable and the back button works. */
export function useUrlState<const K extends readonly string[]>(keys: K): { [P in K[number]]: string } {
  type State = { [P in K[number]]: string }
  const state = reactive(Object.fromEntries(keys.map(key => [key, '']))) as State
  const read = (): void => {
    const parsed = parseQueryState(window.location.search)
    for (const key of keys as readonly (K[number])[]) state[key] = parsed[key] ?? ''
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
