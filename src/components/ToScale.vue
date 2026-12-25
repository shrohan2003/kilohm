<script setup lang="ts">
import { computed } from 'vue'
import type { Picture, Product } from '../data/products'
import { realSize, rulerLength } from '../lib/compare'
import ProductPicture from './ProductPicture.vue'

/** Draws products next to each other at one scale, with a ruler underneath. Everything is placed in millimetres. */
const { items, ratio = 2, first = false } = defineProps<{ items: { product: Product; picture: Picture }[]; ratio?: number; first?: boolean }>()

const drawing = computed(() => {
  const real = items.map(({ product, picture }) => ({ product, picture, ...realSize(product, picture) }))
  const widths = real.reduce((sum, r) => sum + r.width, 0)
  const tallest = Math.max(...real.map((r) => r.height))
  // Fill the frame by width or by height, whichever is tighter.
  const width = Math.max(widths * (real.length > 1 ? 1.22 : 1.16), tallest * 1.12 * ratio)
  const gap = (width - widths) / (real.length + 1)
  let x = 0
  const placed = real.map((r) => {
    x += gap
    const left = x
    x += r.width
    return { ...r, left: (left / width) * 100, share: (r.width / width) * 100 }
  })
  const ruler = rulerLength(width)
  return { placed, ruler, ticks: Array.from({ length: Math.floor(width / ruler) + 1 }, (_, i) => i * ruler).filter((mm) => mm < width * 0.9), at: (mm: number) => (mm / width) * 100 }
})
</script>

<template>
  <figure :style="{ '--fine': `${drawing.at(drawing.ruler / 10)}%` }">
    <div class="stage" :style="{ aspectRatio: String(ratio) }">
      <ProductPicture
        v-for="p in drawing.placed" :key="p.product.slug + p.picture" :picture="p.picture" :alt="p.product.name" :first="first"
        :sizes="`(max-width: 960px) ${Math.ceil(p.share)}vw, ${Math.ceil(p.share * 0.7)}vw`" :style="{ left: `${p.left}%`, width: `${p.share}%` }"
      />
    </div>
    <figcaption>
      <span class="hidden">Drawn to scale. The ruler is marked every {{ drawing.ruler }} mm.</span>
      <span v-for="(mm, i) in drawing.ticks" :key="mm" class="num" :class="{ late: i % 2 }" :style="{ left: `${drawing.at(mm)}%` }" aria-hidden="true">{{ mm }}{{ i === 0 ? ' mm' : '' }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
figure { background: var(--body); }
.stage { position: relative; }
.stage img { position: absolute; bottom: 0; height: auto; animation: settle 0.35s ease-out; }
@keyframes settle { from { opacity: 0; } }
figcaption { position: relative; height: 40px; overflow: hidden; border-top: 2px solid var(--ink); background: repeating-linear-gradient(90deg, var(--ink) 0 1px, transparent 1px 10%) 0 0 / calc(var(--fine) * 10) 9px repeat-x var(--paper); }
figcaption .num { position: absolute; top: 0; height: 18px; padding: 12px 0 0 5px; border-left: 2px solid var(--ink); font-size: 0.8rem; line-height: 1; white-space: nowrap; }
@media (max-width: 560px) { .late { font-size: 0 !important; } }
</style>
