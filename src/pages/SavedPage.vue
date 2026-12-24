<script setup lang="ts">
import { computed } from 'vue'
import CompareToggle from '../components/CompareToggle.vue'
import PartBands from '../components/PartBands.vue'
import ProductPicture from '../components/ProductPicture.vue'
import SaveButton from '../components/SaveButton.vue'
import { findProduct, inStock, priceFrom, variantOf } from '../data/products'
import { saved } from '../lib/bag'
import { taka } from '../lib/money'

const items = computed(() => saved.value.flatMap((slug) => findProduct(slug) ?? []))
</script>

<template>
  <div class="page">
    <h1>Saved</h1>
    <div v-if="!items.length" class="empty">
      <p>Nothing saved yet. Press Save on a product and it waits here, on this device.</p>
      <RouterLink class="button" to="/shop">Open the shop</RouterLink>
    </div>
    <ul v-else>
      <li v-for="p in items" :key="p.slug">
        <ProductPicture :picture="variantOf(p).picture" sizes="120px" />
        <div><PartBands :part="p.part" /><RouterLink :to="`/products/${p.slug}`">{{ p.name }}</RouterLink><p>{{ p.summary }}</p></div>
        <b class="num">{{ taka(priceFrom(p)) }}<small v-if="!inStock(p)">Sold out</small></b>
        <span class="act"><CompareToggle :product="p" /><SaveButton :product="p" /></span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
ul { margin-top: 26px; border-top: 2px solid var(--ink); }
li { display: grid; grid-template-columns: 130px 1fr 110px auto; align-items: center; gap: 12px 28px; padding: 20px 0; border-bottom: 1px solid var(--line); }
img { width: 120px; height: 104px; object-fit: contain; }
a:not(.button) { display: block; font-size: 1.2rem; font-weight: 700; }
p { max-width: 52ch; color: var(--soft); }
small { display: block; color: var(--bad); font-weight: 600; }
.act { display: flex; gap: 22px; }
@media (max-width: 760px) { li { grid-template-columns: 90px 1fr; } img { width: 90px; height: 84px; } li > b, .act { grid-column: 2; } }
</style>
