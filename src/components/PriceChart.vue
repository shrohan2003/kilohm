<script setup lang="ts">
import { computed, ref } from 'vue'
import { priceFrom, variantOf, type Product } from '../data/products'
import { layout } from '../lib/chart'
import { taka } from '../lib/money'
import type { Spec } from '../lib/specs'
import ProductPicture from './ProductPicture.vue'

/**
 * The whole shop as a scatter chart. Wide screens have the price along the bottom.
 * On phones the chart is turned: cheap is at the top and the other axis runs across.
 * Both layouts are calculated once and CSS picks one, so nothing jumps while loading.
 */
const { up } = defineProps<{ up: Spec }>()

const wide = computed(() => layout(up, 7.4, 17))
const tall = computed(() => layout(up, 5.6, 21))
const items = computed(() =>
  wide.value.points
    .map((w) => ({ product: w.product, w, t: tall.value.points.find((t) => t.product === w.product)! }))
    .sort((a, b) => priceFrom(a.product) - priceFrom(b.product)),
)
const active = ref<Product>()
const point = computed(() => items.value.find((i) => i.product === active.value))
const numbers = (p: Product) => `${taka(priceFrom(p))}, ${up.write(up.read(p)!)}`
const place = (i: (typeof items.value)[number]) => ({ '--wx': i.w.px, '--wy': i.w.py, '--tx': i.t.py, '--ty': i.t.px })
</script>

<template>
  <div class="chart">
    <div class="plot">
      <span v-for="t in wide.x.ticks" :key="`x${t.value}`" class="tick tick--x wide num" :style="{ left: `${t.at}%` }">{{ t.label }}</span>
      <span v-for="t in wide.y.ticks" :key="`y${t.value}`" class="tick tick--y wide num" :style="{ bottom: `${t.at}%` }">{{ t.label }}</span>
      <span v-for="t in tall.x.ticks" :key="`tx${t.value}`" class="tick tick--y tall num" :style="{ top: `${t.at}%` }">{{ t.label }}</span>
      <span v-for="(t, i) in tall.y.ticks" :key="`ty${t.value}`" class="tick tick--x tall num" :class="{ quiet: i % 2 }" :style="{ left: `${t.at}%` }">{{ t.label }}</span>

      <svg class="wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path v-for="i in items" :key="i.product.slug" :d="`M${i.w.x} ${100 - i.w.y}L${i.w.px} ${100 - i.w.py}`" /></svg>
      <svg class="tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path v-for="i in items" :key="i.product.slug" :d="`M${i.t.y} ${i.t.x}L${i.t.py} ${i.t.px}`" /></svg>

      <div v-if="point" class="cross wide" :style="{ left: `${point.w.x}%`, bottom: `${point.w.y}%` }" aria-hidden="true"><i /><b /></div>

      <span v-for="i in items" :key="`dot-${i.product.slug}`" class="dot" :style="{ '--wx': i.w.x, '--wy': i.w.y, '--tx': i.t.y, '--ty': i.t.x }" aria-hidden="true"></span>
      <ol>
        <li v-for="i in items" :key="i.product.slug" :style="place(i)">
          <RouterLink :to="`/products/${i.product.slug}`" :aria-label="`${i.product.name}, ${numbers(i.product)}`" @mouseenter="active = i.product" @mouseleave="active = undefined" @focus="active = i.product" @blur="active = undefined">
            <ProductPicture :picture="variantOf(i.product).picture" sizes="(max-width: 760px) 22vw, 7vw" eager />
            <span class="tag" aria-hidden="true"><b>{{ i.product.name }}</b> <span class="num">{{ numbers(i.product) }}</span></span>
          </RouterLink>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.chart { overflow-x: clip; padding: 0 clamp(40px, 4vw, 64px) 44px 84px; background: var(--body); }
.plot { position: relative; height: clamp(470px, calc(100svh - var(--header) - 190px), 860px); border-left: 2px solid var(--ink); border-bottom: 2px solid var(--ink); }
.tall { display: none !important; }
.tick { position: absolute; font-size: 0.84rem; color: var(--soft); white-space: nowrap; pointer-events: none; }
.tick--x { bottom: 0; height: 100%; border-left: 1px solid var(--grid); }
.tick--x.wide { display: flex; align-items: flex-end; line-height: 1; }
.tick--y { left: 0; width: 100%; border-top: 1px solid var(--grid); }
svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
path { stroke: var(--ink); stroke-width: 1px; vector-effect: non-scaling-stroke; opacity: 0.45; }
li { position: absolute; left: calc(var(--wx) * 1%); bottom: calc(var(--wy) * 1%); width: 6.9%; height: 15.5%; transform: translate(-50%, 50%); transition: left 0.5s cubic-bezier(0.3, 0.9, 0.3, 1), bottom 0.5s cubic-bezier(0.3, 0.9, 0.3, 1); }
li a { position: relative; display: block; width: 100%; height: 100%; }
li img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.18s ease-out; }
li:hover, li:focus-within { z-index: 5; }
li a:hover img, li a:focus-visible img { transform: scale(1.18); }
.tag { position: absolute; left: 50%; bottom: calc(100% + 8px); display: none; padding: 7px 12px; background: var(--fill); color: var(--on-fill); font-size: 0.92rem; line-height: 1.35; white-space: nowrap; transform: translateX(-50%); pointer-events: none; }
.tag b, .tag .num { display: block; }
li a:hover .tag, li a:focus-visible .tag { display: block; }
.dot { position: absolute; left: calc(var(--wx) * 1%); bottom: calc(var(--wy) * 1%); width: 7px; height: 7px; border-radius: 50%; background: var(--ink); transform: translate(-50%, 50%); pointer-events: none; }
.cross { position: absolute; width: 0; height: 0; pointer-events: none; }
.cross i, .cross b { position: absolute; background: var(--ink); }
.cross i { top: 0; left: -1px; width: 2px; height: 100vh; }
.cross b { right: 0; top: -1px; height: 2px; width: 100vw; }
.plot { clip-path: inset(-60px -40px -44px -84px); }
/* Labels stand outside the plot, on the axis they belong to. */
@media (min-width: 761px) {
  .tick--x { height: calc(100% + 26px); bottom: -26px; padding-left: 6px; }
  .tick--y { left: -76px; width: calc(100% + 76px); padding-top: 3px; }
}
@media (max-width: 760px) {
  .wide { display: none !important; }
  .tall { display: block !important; }
  .chart { padding: 34px 14px 24px 70px; }
  .plot { height: 1340px; border-bottom: 0; border-top: 2px solid var(--ink); clip-path: none; }
  .tick--x { top: -26px; bottom: auto; height: calc(100% + 26px); padding-left: 4px; line-height: 1.2; }
  .tick--x.quiet { color: transparent; }
  .tick--y { left: -62px; width: calc(100% + 62px); padding-top: 2px; }
  li { left: calc(var(--tx) * 1%); top: calc(var(--ty) * 1%); bottom: auto; width: 20%; height: 5.2%; transform: translate(-50%, -50%); }
  .dot { left: calc(var(--tx) * 1%); top: calc(var(--ty) * 1%); bottom: auto; transform: translate(-50%, -50%); }
  .tag { display: none !important; }
}
</style>
