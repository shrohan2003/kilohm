<script setup lang="ts">
import { computed, ref } from 'vue'
import PartBands from '../components/PartBands.vue'
import PriceChart from '../components/PriceChart.vue'
import ToScale from '../components/ToScale.vue'
import { CATEGORIES, findProduct, priceFrom, products, variantOf } from '../data/products'
import { taka } from '../lib/money'
import { specOf, SPECS } from '../lib/specs'

const axes = SPECS.filter((s) => ['weight', 'battery'].includes(s.id))
const up = ref(specOf('weight')!)
const inScale = ['arm-lamp', 'over-ear-headphones', 'studio-microphone', 'desk-clock', 'block-speaker', 'usb-stick'].map((slug) => {
  const product = findProduct(slug)!
  return { product, picture: variantOf(product).picture }
})
const groups = computed(() =>
  CATEGORIES.map((c) => {
    const items = products.filter((p) => p.category === c.id)
    return { ...c, count: items.length, from: Math.min(...items.map(priceFrom)) }
  }),
)
</script>

<template>
  <section aria-labelledby="chart-title">
    <div class="top">
      <h1 id="chart-title">The whole shop on one chart</h1>
      <fieldset>
        <legend>Price against</legend>
        <label v-for="s in axes" :key="s.id"><input v-model="up" type="radio" name="axis" :value="s" /><span>{{ s.name }}</span></label>
      </fieldset>
    </div>
    <PriceChart :up="up" />
  </section>

  <section class="scale" aria-labelledby="scale-title">
    <div>
      <h2 id="scale-title">How big is it, really?</h2>
      <p>Product photos hide size. We draw everything at one scale, with a ruler, on every product page and in every comparison.</p>
      <RouterLink class="button" to="/compare">Compare products</RouterLink>
    </div>
    <ToScale :items="inScale" :ratio="1.9" />
  </section>

  <section class="groups" aria-labelledby="groups-title">
    <h2 id="groups-title">By first digit</h2>
    <ul>
      <li v-for="g in groups" :key="g.id">
        <RouterLink :to="{ path: '/shop', query: { category: g.id } }">
          <PartBands :part="g.digit * 100" big />
          <b>{{ g.name }}</b>
          <span>{{ g.count }} {{ g.count === 1 ? 'product' : 'products' }}</span>
          <span class="num">from {{ taka(g.from) }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 14px 32px; padding: 18px var(--gutter) 22px; background: var(--body); }
h1 { font-size: clamp(2rem, 4.2vw, 3.6rem); }
.top fieldset { display: flex; align-items: center; }
legend { float: left; margin-right: 12px; padding: 0; }
.top label { position: relative; cursor: pointer; }
.top input { position: absolute; opacity: 0; }
.top label span { display: flex; align-items: center; min-height: 44px; padding: 0 16px; border: 2px solid var(--ink); font-weight: 600; }
.top label + label span { border-left: 0; }
.top input:checked + span { background: var(--fill); color: var(--on-fill); }
.top input:focus-visible + span { outline: 3px solid var(--focus); outline-offset: 2px; }

.scale { display: grid; grid-template-columns: minmax(280px, 1fr) 2.300fr; align-items: center; gap: clamp(28px, 5vw, 80px); padding: clamp(56px, 8vw, 120px) 0 clamp(56px, 8vw, 120px) var(--gutter); }
.scale p { max-width: 38ch; margin: 14px 0 24px; color: var(--soft); }
.scale :deep(.stage) { margin-top: 24px; }

.groups { padding: 0 var(--gutter) 96px; }
.groups ul { margin-top: 20px; border-top: 2px solid var(--ink); }
.groups a { display: grid; grid-template-columns: 190px 1fr 140px 140px; align-items: center; gap: 20px; min-height: 68px; border-bottom: 1px solid var(--line); text-decoration: none; }
.groups a:hover { background: var(--body); }
.groups b { font-size: clamp(1.15rem, 2vw, 1.6rem); letter-spacing: -0.02em; }
.groups a > .num { text-align: right; }
@media (max-width: 960px) { .scale { grid-template-columns: 1fr; padding-right: var(--gutter); } }
@media (max-width: 640px) { .groups a { grid-template-columns: 130px 1fr; gap: 0 12px; padding: 12px 0; } .groups a > .num { text-align: left; } .groups b { grid-column: 2; } .groups a > span:nth-child(3) { grid-column: 1; } }
</style>
