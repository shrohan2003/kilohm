<script setup lang="ts">
import { onMounted } from 'vue'
import AppFooter from './components/AppFooter.vue'
import AppHeader from './components/AppHeader.vue'
import CompareTray from './components/CompareTray.vue'
import { readMode } from './lib/mode'
import { loadPersisted } from './lib/persisted'
import { takeover } from './lib/urlState'

onMounted(() => {
  takeover.done = true
  loadPersisted()
  readMode()
})
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>
  <AppHeader />
  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>
  <CompareTray />
  <AppFooter />
</template>

<style scoped>
main { min-height: 70vh; }
main:focus { outline: none; }
</style>
