import { ref } from 'vue'

export type Mode = 'night' | 'day'

export const MODE_KEY = 'kilohm-mode'
/** Colour of the browser bar on phones, the same as the header. */
const BAR: Record<Mode, string> = { night: '#0e161b', day: '#ffffff' }

/** Every page is prerendered at night, so that is also the first value here. */
export const mode = ref<Mode>('night')

/** The script in index.html has already put a saved choice on the page. This only reads it. */
export function readMode() {
  mode.value = document.documentElement.dataset.mode === 'day' ? 'day' : 'night'
}

export function setMode(next: Mode) {
  const apply = () => {
    document.documentElement.dataset.mode = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[next])
    mode.value = next
  }
  try {
    localStorage.setItem(MODE_KEY, next)
  } catch {
    // Private browsing: the choice still works for this visit.
  }
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !still) document.startViewTransition(apply)
  else apply()
}
