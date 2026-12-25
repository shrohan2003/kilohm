<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { findProduct, variantOf } from '../data/products'
import { compared, MOST, toggleCompare } from '../lib/compare'
import ProductPicture from './ProductPicture.vue'

const route = useRoute()
const items = computed(() => compared.value.flatMap((slug) => findProduct(slug) ?? []))
const shown = computed(() => items.value.length > 0 && !['/compare', '/checkout', '/bag'].includes(route.path))
</script>

<template>
  <section v-if="shown" class="tray" aria-label="Chosen for comparison">
    <ul>
      <li v-for="p in items" :key="p.slug">
        <button type="button" :aria-label="`Remove ${p.name} from the comparison`" @click="toggleCompare(p.slug)">
          <ProductPicture :picture="variantOf(p).picture" sizes="44px" /><span aria-hidden="true">×</span>
        </button>
      </li>
      <li v-for="n in MOST - items.length" :key="`free-${n}`" class="free" aria-hidden="true"></li>
    </ul>
    <RouterLink v-if="items.length > 1" to="/compare" class="button">Compare {{ items.length }}</RouterLink>
    <p v-else>Pick one more</p>
  </section>
</template>

<style scoped>
.tray { position: sticky; bottom: 0; z-index: 15; display: flex; align-items: center; justify-content: flex-end; gap: 18px; padding: 10px var(--gutter); border-top: 2px solid var(--ink); background: var(--paper); animation: up 0.2s ease-out; }
@keyframes up { from { transform: translateY(100%); } }
ul { display: flex; gap: 8px; }
button, .free { position: relative; display: grid; place-items: center; width: 54px; height: 54px; padding: 4px; border: 0; background: var(--body); }
.free { border: 1px dashed var(--dash); background: none; }
img { width: 44px; height: 44px; object-fit: contain; }
button span { position: absolute; top: 0; right: 0; width: 18px; height: 18px; background: var(--fill); color: var(--on-fill); font-size: 0.9rem; line-height: 17px; }
p { min-width: 118px; font-weight: 600; }
@media (max-width: 480px) { .tray { gap: 10px; justify-content: space-between; } button, .free { width: 48px; height: 48px; } .button { padding: 8px 14px; } p { min-width: 0; } }
</style>
