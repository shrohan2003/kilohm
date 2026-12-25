<script setup lang="ts">
import { computed, ref } from 'vue'
import PartBands from '../components/PartBands.vue'
import ToScale from '../components/ToScale.vue'
import { CATEGORIES, findProduct, inStock, products, variantOf } from '../data/products'
import { bag, quantityOf, setQuantity } from '../lib/bag'
import { compared, compareRows, MOST, toggleCompare } from '../lib/compare'

const items = computed(() => compared.value.flatMap((slug) => findProduct(slug) ?? []))
const onlyDifferent = ref(false)
const rows = computed(() => compareRows(items.value).filter((row) => !onlyDifferent.value || !row.same))
const free = computed(() => products.filter((p) => !items.value.includes(p)))
const said = ref('')

const SETS = [
  { name: 'Three speakers', slugs: ['block-speaker', 'shower-speaker', 'pocket-speaker'] },
  { name: 'Band, tracker or watch', slugs: ['fitness-band', 'step-tracker', 'quartz-watch'] },
  { name: 'Two microphones', slugs: ['studio-microphone', 'desk-microphone'] },
]

function pick(event: Event) {
  const select = event.target as HTMLSelectElement
  if (select.value) toggleCompare(select.value)
  select.value = ''
}
function add(slug: string) {
  const product = findProduct(slug)!
  const line = { slug, variant: variantOf(product).id }
  const before = quantityOf(bag.value, line)
  bag.value = setQuantity(bag.value, line, before + 1)
  said.value = quantityOf(bag.value, line) > before ? `${product.name} added to your bag.` : `All the ${product.name.toLowerCase()} we have is in your bag.`
}
</script>

<template>
  <div class="page">
    <div class="head">
      <h1>Compare</h1>
      <label v-if="items.length < MOST" class="pick">
        {{ items.length ? 'Add another' : 'Pick a product' }}
        <select @change="pick">
          <option value="">Choose</option>
          <optgroup v-for="c in CATEGORIES" :key="c.id" :label="c.name">
            <option v-for="p in free.filter((x) => x.category === c.id)" :key="p.slug" :value="p.slug">{{ p.name }}</option>
          </optgroup>
        </select>
      </label>
    </div>

    <div v-if="!items.length" class="start">
      <p>Put up to four products next to each other. They are drawn at the same scale, and the better number in each row is marked.</p>
      <ul>
        <li v-for="set in SETS" :key="set.name">
          <ToScale :items="set.slugs.map((s) => ({ product: findProduct(s)!, picture: variantOf(findProduct(s)!).picture }))" :ratio="1.5" />
          <button type="button" @click="compared = set.slugs">{{ set.name }}</button>
        </li>
      </ul>
    </div>

    <template v-else>
      <ToScale :items="items.map((product) => ({ product, picture: variantOf(product).picture }))" :ratio="2.7" first />
      <div class="tools">
        <label v-if="items.length > 1"><input v-model="onlyDifferent" type="checkbox" /> Only what is different</label>
        <button type="button" class="link" @click="compared = []">Start again</button>
        <p role="status">{{ said }}</p>
      </div>
      <div class="scroll" tabindex="0" role="region" aria-label="Comparison table">
        <table :style="{ minWidth: `${130 + items.length * 170}px` }">
          <thead>
            <tr>
              <td></td>
              <th v-for="p in items" :key="p.slug" scope="col">
                <PartBands :part="p.part" />
                <RouterLink :to="`/products/${p.slug}`">{{ p.name }}</RouterLink>
                <button type="button" class="link" :aria-label="`Remove ${p.name}`" @click="toggleCompare(p.slug)">Remove</button>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.name">
              <th scope="row">{{ row.name }}</th>
              <td v-for="(cell, i) in row.cells" :key="i" :class="{ best: cell.best, none: cell.text === 'None' }"><span class="num">{{ cell.text }}</span><span v-if="cell.best" class="hidden"> (best)</span></td>
            </tr>
            <tr>
              <th scope="row"><span class="hidden">Buy</span></th>
              <td v-for="p in items" :key="p.slug">
                <button v-if="inStock(p)" type="button" class="button" :aria-label="`Add ${p.name} to bag`" @click="add(p.slug)">Add to bag</button>
                <b v-else class="gone">Sold out</b>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 14px 28px; margin-bottom: 26px; }
.pick { display: flex; align-items: center; gap: 12px; font-weight: 600; }
.pick select { max-width: 220px; }
.start p { max-width: 54ch; color: var(--soft); }
.start ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 32px; }
.start li { position: relative; }
.start li button { padding: 14px 0; border: 0; background: none; font-size: 1.15rem; font-weight: 600; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; }
.start li button::after { content: ''; position: absolute; inset: 0; }
.start li button:hover { text-decoration-thickness: 3px; }
:deep(.stage) { margin-top: 22px; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 28px; margin: 18px 0 8px; }
.tools label { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
thead td, tbody th { width: 150px; }
th, td { padding: 13px 18px 13px 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
thead th, thead td { border-bottom: 2px solid var(--ink); vertical-align: bottom; }
thead a { display: block; margin-top: 6px; font-size: 1.15rem; line-height: 1.2; }
thead .link { font-weight: 400; }
tbody th { font-weight: 600; }
.best .num { padding: 3px 8px; margin-left: -8px; background: var(--blue); color: var(--dark); font-weight: 700; }
.none { color: var(--soft); }
.gone { color: var(--bad); }
@media (max-width: 760px) {
  .start ul { grid-template-columns: 1fr; }
  thead td, tbody th { width: 104px; }
  tbody th { position: sticky; left: 0; background: var(--paper); }
}
</style>
