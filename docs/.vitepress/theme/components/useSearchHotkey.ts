import { type Ref } from 'vue'
import { useWindowEvents } from './useWindowEvents.ts'

/** True when `/` is a literal character for the focused element. */
const isTyping = (target: EventTarget | null): boolean => {
  const element = target as HTMLElement | null
  return !!element
    && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName))
}

/**
 * Focus a search field on `/`, the shortcut docs sites share. It stays out of
 * the way while the user is already typing and never fires with a modifier, so
 * browser shortcuts keep working.
 */
export function useSearchHotkey(input: Ref<HTMLInputElement | null>): void {
  const focus = (event: Event): void => {
    const { key, metaKey, ctrlKey, altKey, target } = event as KeyboardEvent
    if (key !== '/' || metaKey || ctrlKey || altKey || isTyping(target)) return
    const element = input.value
    if (!element) return
    event.preventDefault()
    element.focus()
  }
  useWindowEvents({ keydown: focus })
}
