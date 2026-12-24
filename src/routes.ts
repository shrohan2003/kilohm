import type { RouteRecordRaw } from 'vue-router'
import AboutPage from './pages/AboutPage.vue'
import BagPage from './pages/BagPage.vue'
import CheckoutPage from './pages/CheckoutPage.vue'
import ComparePage from './pages/ComparePage.vue'
import ContactPage from './pages/ContactPage.vue'
import HomePage from './pages/HomePage.vue'
import NotFoundPage from './pages/NotFoundPage.vue'
import ProductPage from './pages/ProductPage.vue'
import SavedPage from './pages/SavedPage.vue'
import ShopPage from './pages/ShopPage.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  { path: '/shop', component: ShopPage },
  { path: '/products/:slug', component: ProductPage },
  { path: '/compare', component: ComparePage },
  { path: '/wishlist', component: SavedPage },
  { path: '/bag', component: BagPage },
  { path: '/checkout', component: CheckoutPage },
  { path: '/about', component: AboutPage },
  { path: '/contact', component: ContactPage },
  { path: '/:rest(.*)*', component: NotFoundPage },
]
