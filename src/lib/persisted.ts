import { ref, watch, type Ref } from 'vue'

const loaders: (() => void)[] = []

/**
 * A ref that is mirrored to localStorage. It starts with `initial`, so the first
 * render matches the prerendered page, and is filled by `loadPersisted` afterwards.
 * `parse` receives whatever was saved and must return a safe value.
 */
export function persisted<T>(key: string, initial: T, parse: (saved: unknown) => T): Ref<T> {
  const state = ref(initial) as Ref<T>
  let fromStorage = false

  const load = () => {
    fromStorage = true
    try {
      const saved = localStorage.getItem(key)
      state.value = saved === null ? initial : parse(JSON.parse(saved))
    } catch {
      state.value = initial
    }
    fromStorage = false
  }
  loaders.push(load)
  watch(
    state,
    (value) => {
      if (fromStorage) return
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Private browsing or a full disk: the store still works for this visit.
      }
    },
    { flush: 'sync' },
  )
  return state
}

/** Reads everything that was saved, and again whenever another tab changes it. */
export function loadPersisted() {
  loaders.forEach((load) => load())
  window.addEventListener('storage', () => loaders.forEach((load) => load()))
}
