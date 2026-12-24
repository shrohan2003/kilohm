<script setup lang="ts">
import { computed } from 'vue'
import OrderTotals from '../components/OrderTotals.vue'
import PartBands from '../components/PartBands.vue'
import ProductPicture from '../components/ProductPicture.vue'
import QuantityBox from '../components/QuantityBox.vue'
import { bag, fill, missing, setQuantity } from '../lib/bag'
import { taka } from '../lib/money'
import { variantOf } from '../data/products'

const lines = computed(() => fill(bag.value))
const gaps = computed(() => missing(bag.value))
</script>

<template>
  <div class="page">
    <h1>Your bag</h1>
    <div v-if="!lines.length" class="empty">
      <p>Open circuit: there is nothing in it yet.</p>
      <RouterLink class="button" to="/shop">Open the shop</RouterLink>
    </div>
    <div v-else class="bag">
      <div>
        <!-- Laid out like a bill of materials. -->
        <ul>
          <li v-for="l in lines" :key="l.slug + l.variant">
            <ProductPicture :picture="l.chosen.picture" sizes="84px" />
            <div class="name">
              <RouterLink :to="{ path: `/products/${l.slug}`, query: l.product.choice ? { type: l.variant } : {} }">{{ l.product.name }}</RouterLink>
              <small v-if="l.product.choice">{{ l.chosen.name }}</small>
              <PartBands :part="l.product.part" />
            </div>
            <QuantityBox :model-value="l.quantity" :name="l.product.name" :max="l.chosen.stock" @update:model-value="bag = setQuantity(bag, l, $event)" />
            <span class="each num">× {{ taka(l.chosen.price) }}</span>
            <b class="num">{{ taka(l.total) }}</b>
            <button type="button" class="link" :aria-label="`Remove ${l.product.name}`" @click="bag = setQuantity(bag, l, 0)">Remove</button>
          </li>
        </ul>
        <div v-for="g in gaps" :key="g.product.slug" class="gap">
          <p>The {{ g.product.name.toLowerCase() }} needs a {{ g.need.name.toLowerCase() }}, and there is none in your bag.</p>
          <button type="button" class="button button--plain" @click="bag = setQuantity(bag, { slug: g.need.slug, variant: variantOf(g.need).id }, 1)">Add one, {{ taka(variantOf(g.need).price) }}</button>
        </div>
      </div>
      <section aria-label="Total">
        <OrderTotals />
        <RouterLink class="button" to="/checkout">Go to checkout</RouterLink>
      </section>
    </div>
  </div>
</template>

<style scoped>
.bag { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 32px clamp(32px, 5vw, 88px); margin-top: 26px; }
ul { border-top: 2px solid var(--ink); }
li { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto 90px 90px auto; align-items: center; gap: 8px 20px; padding: 16px 0; border-bottom: 1px solid var(--line); }
img { width: 84px; height: 76px; object-fit: contain; }
.name a { display: block; font-weight: 700; font-size: 1.06rem; }
.name small { display: block; color: var(--soft); font-size: 0.94rem; }
.each { color: var(--soft); }
li b { text-align: right; }
.gap { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; margin-top: 20px; padding: 16px 20px; background: var(--body); }
.gap p { max-width: 46ch; }
section { align-self: start; padding-top: 8px; border-top: 2px solid var(--ink); }
section .button { width: 100%; margin-top: 18px; }
@media (max-width: 1080px) { .bag { grid-template-columns: minmax(0, 1fr); } section { max-width: 440px; width: 100%; } }
@media (max-width: 760px) { li { grid-template-columns: 84px minmax(0, 1fr) auto; } .each { display: none; } li .box { grid-column: 2; } li b { grid-column: 3; grid-row: 1; } li .link { grid-column: 3; grid-row: 2; } }
</style>
