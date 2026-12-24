import { createSSRApp } from 'vue'
import { createRouter, type RouterHistory } from 'vue-router'
import App from './App.vue'
import { applyMeta } from './meta'
import { routes } from './routes'

/** Used by the browser, by prerendering and by the tests, each with its own history. */
export function createStore(history: RouterHistory) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.path === from.path) return to.hash && to.hash !== from.hash ? { el: to.hash } : false
      return to.hash ? { el: to.hash } : { top: 0 }
    },
  })
  router.afterEach((to) => typeof document !== 'undefined' && applyMeta(to.path))
  const app = createSSRApp(App)
  app.use(router)
  return { app, router }
}
