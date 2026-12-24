import { onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** False while the prerendered HTML is being taken over, true afterwards. Set once by App.vue. */
export const takeover = { done: false }

/**
 * State that is mirrored to the address bar. The page works from its own copy and
 * the router follows, so two quick changes never overwrite each other.
 */
export function useUrlState<T extends object>(read: (params: URLSearchParams) => T, write: (value: T) => URLSearchParams) {
  const route = useRoute()
  const router = useRouter()
  const path = route.path
  const params = () => new URLSearchParams(Object.entries(route.query).flatMap(([key, value]) => (typeof value === 'string' ? [[key, value]] : [])))
  // The prerendered page knows no parameters, so the first render must not either.
  const state = reactive(read(takeover.done ? params() : new URLSearchParams())) as T
  onMounted(() => Object.assign(state, read(params())))

  // Follow links and the back button, but not our own updates.
  watch(
    () => route.query,
    () => route.path === path && write(state).toString() !== params().toString() && Object.assign(state, read(params())),
  )
  const update = (change: Partial<T>) => {
    Object.assign(state, change)
    void router.replace({ query: Object.fromEntries(write(state)), hash: route.hash, state: { keepScroll: true } })
  }
  return [state, update] as const
}
