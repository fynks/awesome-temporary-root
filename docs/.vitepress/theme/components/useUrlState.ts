import { onMounted, reactive, watch } from 'vue'
import { buildQueryState, parseQueryState } from '../filters.ts'
import { useWindowEvents } from './useWindowEvents.ts'

/** Explorer state, mirrored into the URL so results are shareable and the back button works. */
export function useUrlState<const K extends readonly string[]>(keys: K): { [P in K[number]]: string } {
  type State = { [P in K[number]]: string }
  const keyList = keys as readonly K[number][]
  const state = reactive(Object.fromEntries(keyList.map(key => [key, '']))) as State
  // The last query written to (or read from) the URL, so echoing state back
  // into history does not push an identical entry.
  let current = ''
  const read = (): void => {
    const parsed = parseQueryState(window.location.search)
    for (const key of keyList) state[key] = parsed[key] ?? ''
    current = buildQueryState(parsed)
  }
  const write = (): void => {
    const query = buildQueryState(state)
    if (query === current) return
    current = query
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
