<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { count, fill, bag, saved } from '../lib/bag'
import { compared } from '../lib/compare'
import { taka } from '../lib/money'
import BaseDialog from './BaseDialog.vue'
import ModeButton from './ModeButton.vue'
import SearchDialog from './SearchDialog.vue'

const route = useRoute()
const searching = ref(false)
const menu = ref(false)
const worth = computed(() => taka(fill(bag.value).reduce((sum, l) => sum + l.total, 0)))
const links = computed(() => [
  { to: '/shop', text: 'Shop' },
  { to: '/compare', text: compared.value.length ? `Compare (${compared.value.length})` : 'Compare' },
  { to: '/about', text: 'Part numbers' },
  { to: '/wishlist', text: saved.value.length ? `Saved (${saved.value.length})` : 'Saved' },
])
</script>

<template>
  <!-- The header is a wire, and everything in it sits on the wire like a component. -->
  <header>
    <RouterLink to="/" class="logo" aria-label="Kilohm, home">
      <svg viewBox="0 0 74 30" aria-hidden="true">
        <path fill="var(--blue)" d="M0 6q6-6 13 0h48q7-6 13 0v18q-6 6-13 0H13q-7 6-13 0z" />
        <path fill="var(--brown)" d="M20 6h7v18h-7z" /><path fill="var(--black)" d="M32 6h7v18h-7z" /><path fill="var(--red)" d="M44 6h7v18h-7z" />
      </svg>
      <b>Kilohm</b>
    </RouterLink>
    <nav aria-label="Main">
      <RouterLink v-for="l in links" :key="l.to" :to="l.to" :aria-current="route.path === l.to ? 'page' : undefined">{{ l.text }}</RouterLink>
    </nav>
    <span class="end">
      <ModeButton />
      <button type="button" class="search" aria-label="Search" @click="searching = true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5.500 5.500" /></svg>
        <span>Search</span>
      </button>
      <button type="button" class="menu" @click="menu = true">Menu</button>
      <RouterLink to="/bag" class="bag" :aria-label="count ? `Bag, ${count} ${count === 1 ? 'item' : 'items'}, ${worth}` : 'Bag, empty'">
        Bag <span v-if="count" class="num">{{ count }}</span>
      </RouterLink>
    </span>
  </header>
  <SearchDialog v-model="searching" />
  <BaseDialog v-model="menu" title="Menu">
    <nav class="menu__links" aria-label="Menu">
      <RouterLink v-for="l in [...links, { to: '/contact', text: 'Delivery and contact' }]" :key="l.to" :to="l.to" @click="menu = false">{{ l.text }}</RouterLink>
    </nav>
  </BaseDialog>
</template>

<style scoped>
header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; height: var(--header); padding: 0 var(--gutter); background: linear-gradient(var(--ink), var(--ink)) 0 50% / 100% 2px no-repeat var(--paper); }
.logo { display: flex; align-items: center; padding-right: 14px; text-decoration: none; font-size: 1.5rem; letter-spacing: -0.04em; }
.logo svg { width: 74px; height: 30px; }
.logo b { padding: 4px 0 4px 10px; background: var(--paper); font-weight: 800; }
nav { display: flex; gap: clamp(18px, 3.4vw, 56px); }
nav a, .end button { display: inline-flex; align-items: center; min-height: 44px; padding: 0 12px; border: 0; background: var(--paper); text-decoration: none; font-weight: 500; white-space: nowrap; }
nav a:hover, .end button:hover, nav a[aria-current] { text-decoration: underline; text-decoration-thickness: 2px; }
.end { display: flex; align-items: center; gap: clamp(8px, 2vw, 30px); }
.search svg { display: none; width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.400; stroke-linecap: round; }
.menu { display: none !important; }
.bag { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; background: var(--fill); color: var(--on-fill); font-weight: 600; text-decoration: none; }
.bag .num { display: grid; place-items: center; min-width: 24px; height: 24px; padding: 0 5px; background: var(--blue); color: var(--dark); font-size: 0.88rem; }
.menu__links { display: grid; gap: 0; margin-top: 26px; }
.menu__links a { min-height: 56px; padding: 0; border-bottom: 1px solid var(--line); font-size: 1.3rem; }
@media (max-width: 960px) {
  header > nav { display: none; }
  .menu { display: inline-flex !important; }
}
@media (max-width: 480px) {
  .logo { padding-right: 4px; font-size: 1.24rem; }
  .logo svg { width: 48px; height: 20px; }
  .logo b { padding-left: 7px; }
  .end { gap: 4px; }
  .end button { padding: 0 7px; }
  .bag { padding: 0 12px; }
  .search svg { display: block; }
  .search span { display: none; }
}
@media (max-width: 345px) {
  .logo svg { width: 38px; height: 16px; }
  .end { gap: 0; }
  .bag { padding: 0 9px; }
}
</style>
