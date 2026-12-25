import { createWebHistory } from 'vue-router'
import { createStore } from './app'
import './styles/base.css'

const { app, router } = createStore(createWebHistory(import.meta.env.BASE_URL))
router.isReady().then(() => app.mount('#app'))
