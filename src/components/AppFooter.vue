<script setup lang="ts">
import { PORTFOLIO } from '../data/site'
</script>

<template>
  <footer>
    <nav aria-label="Footer">
      <RouterLink to="/shop">Shop</RouterLink>
      <RouterLink to="/compare">Compare</RouterLink>
      <RouterLink to="/about">Part numbers</RouterLink>
      <RouterLink to="/contact">Delivery and contact</RouterLink>
    </nav>
    <p>Kilohm is an invented store. Products, prices, measurements and stock are examples, and nothing here can be ordered.</p>
    <p><a :href="PORTFOLIO">Demo store, designed and built by Shanjidul Hasan Rohan</a></p>
  </footer>
</template>

<style scoped>
footer { display: grid; grid-template-columns: 1fr 1fr auto; gap: 24px 48px; padding: 40px var(--gutter) 56px; background: var(--footer); color: #dfe9ee; font-size: 0.95rem; }
nav { display: flex; flex-wrap: wrap; gap: 0 26px; align-content: start; }
nav a { min-height: 44px; }
p { max-width: 46ch; }
a:focus-visible { outline-color: var(--blue); }
@media (max-width: 960px) { footer { grid-template-columns: 1fr; padding-bottom: 96px; } }
</style>
