<script setup lang="ts">
import { computed, ref } from 'vue'
import CompareToggle from '../components/CompareToggle.vue'
import PartBands from '../components/PartBands.vue'
import ProductPicture from '../components/ProductPicture.vue'
import { CATEGORIES, inStock, priceFrom, products, variantOf, type Product } from '../data/products'
import { applyFilters, LINKS, NONE, readFilters, writeFilters, type SortKey } from '../lib/filters'
import { taka } from '../lib/money'
import { place, specOf } from '../lib/specs'
import { useUrlState } from '../lib/urlState'

const [filters, update] = useUrlState(readFilters, writeFilters)
const found = computed(() => applyFilters(products, filters))
const filtered = computed(() => writeFilters({ ...filters, sort: 'part', down: false, view: 'table' }).size > 0)
const open = ref(false)
const clear = () => update({ ...NONE, view: filters.view, sort: filters.sort, down: filters.down })

const columns = (['price', 'weight', 'battery', 'water'] as const).map((id) => specOf(id)!)
const PRICES = [500, 1000, 2000, 5000]
const BATTERY: [hours: number, text: string][] = [[4, '4 hours or more'], [12, '12 hours or more'], [120, '5 days or more']]
const WATER: [level: number, text: string][] = [[3, 'Rain'], [5, 'Water jets'], [7, 'Under water']]

/** First click sorts the useful way round, second click turns it. */
function sortBy(key: SortKey) {
  const usual = specOf(key)?.better === 'high'
  update({ sort: key, down: filters.sort === key ? !filters.down : usual })
}
const direction = (key: SortKey) => (filters.sort !== key ? 'none' : filters.down ? 'descending' : 'ascending')
const cell = (p: Product, id: (typeof columns)[number]) => {
  const value = id.read(p)
  return value === undefined ? undefined : { text: id.write(value), at: place(id, value) }
}
const short = (p: Product) => columns.slice(1).flatMap((c) => cell(p, c)?.text ?? []).join(', ')
</script>

<template>
  <div class="shop">
    <form class="filters" :class="{ open }" aria-label="Filters" @submit.prevent>
      <div class="field">
        <label for="q">Search in the list</label>
        <input id="q" type="search" autocomplete="off" :value="filters.q" @input="update({ q: ($event.target as HTMLInputElement).value })" />
      </div>
      <button type="button" class="button button--plain more" :aria-expanded="open" @click="open = !open">{{ open ? 'Fewer filters' : 'More filters' }}</button>
      <div class="pick">
        <label for="category">Category</label>
        <select id="category" :value="filters.category" @change="update({ category: ($event.target as HTMLSelectElement).value as typeof filters.category })">
          <option value="">All</option>
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ c.digit }}xx {{ c.name }}</option>
        </select>
      </div>
      <div class="pick">
        <label for="max">Price up to</label>
        <select id="max" :value="filters.max" @change="update({ max: Number(($event.target as HTMLSelectElement).value) })">
          <option :value="0">Any</option>
          <option v-for="p in PRICES" :key="p" :value="p">{{ taka(p) }}</option>
        </select>
      </div>
      <div class="pick">
        <label for="battery">Battery</label>
        <select id="battery" :value="filters.battery" @change="update({ battery: Number(($event.target as HTMLSelectElement).value) })">
          <option :value="0">Any or none</option>
          <option v-for="[h, text] in BATTERY" :key="h" :value="h">{{ text }}</option>
        </select>
      </div>
      <div class="pick">
        <label for="water">Survives</label>
        <select id="water" :value="filters.water" @change="update({ water: Number(($event.target as HTMLSelectElement).value) })">
          <option :value="0">Any</option>
          <option v-for="[level, text] in WATER" :key="level" :value="level">{{ text }}</option>
        </select>
      </div>
      <div class="pick">
        <label for="link">Connects by</label>
        <select id="link" :value="filters.link" @change="update({ link: ($event.target as HTMLSelectElement).value as typeof filters.link })">
          <option value="">Any</option>
          <option v-for="l in LINKS" :key="l">{{ l }}</option>
        </select>
      </div>
      <label class="check"><input type="checkbox" :checked="filters.stock" @change="update({ stock: ($event.target as HTMLInputElement).checked })" /> In stock</label>
    </form>

    <section class="results" aria-labelledby="shop-title">
      <div class="bar">
        <h1 id="shop-title">{{ CATEGORIES.find((c) => c.id === filters.category)?.name ?? 'All parts' }}</h1>
        <p aria-live="polite" class="num">{{ found.length }} of {{ products.length }}</p>
        <button v-if="filtered" type="button" class="link" @click="clear">Clear filters</button>
        <label class="sort">Sort
          <select :value="filters.sort" @change="sortBy(($event.target as HTMLSelectElement).value as SortKey)">
            <option value="part">Part number</option>
            <option value="name">Name</option>
            <option v-for="c in columns" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <div class="view" role="group" aria-label="View">
          <button type="button" :aria-pressed="filters.view === 'table'" @click="update({ view: 'table' })">Table</button>
          <button type="button" :aria-pressed="filters.view === 'pictures'" @click="update({ view: 'pictures' })">Pictures</button>
        </div>
      </div>

      <div v-if="!found.length" class="empty">
        <h2>Nothing measures up</h2>
        <p>No product fits all of these at once. Loosen one filter, or start again.</p>
        <button type="button" class="button" @click="clear">Clear filters</button>
      </div>

      <table v-else-if="filters.view === 'table'">
        <caption class="hidden">Products with their measurements. Use the buttons in the header to sort.</caption>
        <thead>
          <tr>
            <th scope="col" :aria-sort="direction('part')"><button type="button" @click="sortBy('part')">Part</button></th>
            <th scope="col" :aria-sort="direction('name')"><button type="button" @click="sortBy('name')">Name</button></th>
            <th v-for="c in columns" :key="c.id" scope="col" :aria-sort="direction(c.id)"><button type="button" @click="sortBy(c.id)">{{ c.name }}</button></th>
            <th scope="col"><span class="hidden">Compare</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(p, i) in found" :key="p.slug" :class="{ out: !inStock(p) }">
            <td class="pic"><ProductPicture :picture="variantOf(p).picture" sizes="76px" :eager="i < 8" /></td>
            <th scope="row">
              <RouterLink :to="`/products/${p.slug}`">{{ p.name }}</RouterLink>
              <PartBands :part="p.part" />
              <span class="short num">{{ short(p) }}</span>
            </th>
            <td v-for="c in columns" :key="c.id" class="value num" :class="`value--${c.id}`">
              <template v-if="cell(p, c)"><span v-if="c.id === 'price' && p.variants.length > 1 && new Set(p.variants.map((v) => v.price)).size > 1" class="from">from </span>{{ cell(p, c)!.text }}<i :style="{ '--at': cell(p, c)!.at }" /></template>
              <span v-else class="none"><span class="hidden">None</span></span>
            </td>
            <td class="act"><span v-if="!inStock(p)" class="gone">Sold out</span><CompareToggle :product="p" /></td>
          </tr>
        </tbody>
      </table>

      <ul v-else class="pictures">
        <li v-for="(p, i) in found" :key="p.slug" :class="{ out: !inStock(p) }">
          <RouterLink :to="`/products/${p.slug}`"><ProductPicture :picture="variantOf(p).picture" sizes="(max-width: 640px) 42vw, 20vw" :eager="i < 6" /><b>{{ p.name }}</b></RouterLink>
          <p><span class="num">{{ taka(priceFrom(p)) }}</span><span v-if="!inStock(p)" class="gone"> Sold out</span></p>
          <CompareToggle :product="p" />
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.shop { display: grid; grid-template-columns: 250px 1fr; }
.filters { position: sticky; top: var(--header); align-self: start; max-height: calc(100vh - var(--header)); overflow-y: auto; padding: 26px 24px 32px var(--gutter); background: var(--body); min-height: calc(100vh - var(--header)); }
.pick { display: grid; gap: 4px; margin-bottom: 14px; }
.pick label { font-weight: 600; }
.pick select { width: 100%; }
.more { display: none; }
.check { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; font-weight: 600; }
.results { min-width: 0; padding: 26px var(--gutter) 88px 32px; }
.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 22px; margin-bottom: 14px; }
.bar h1 { font-size: clamp(1.8rem, 3vw, 2.6rem); }
.sort { display: none; align-items: center; gap: 8px; }
.view { display: flex; margin-left: auto; }
.view button { min-height: 44px; padding: 0 16px; border: 2px solid var(--ink); background: var(--paper); font-weight: 600; }
.view button + button { border-left: 0; }
.view [aria-pressed='true'] { background: var(--fill); color: var(--on-fill); }

table { width: 100%; border-collapse: collapse; }
thead th { position: sticky; top: var(--header); z-index: 3; padding: 0; background: var(--paper); box-shadow: inset 0 -2px var(--ink); text-align: left; }
thead button { display: inline-flex; align-items: center; gap: 6px; width: 100%; min-height: 48px; padding: 0 10px 0 0; border: 0; background: none; font-weight: 600; font-size: 0.94rem; text-align: left; white-space: nowrap; }
thead button::after { content: ''; border: 5px solid transparent; border-top-color: var(--dash); transform: translateY(3px); }
[aria-sort='ascending'] button::after { border-top-color: transparent; border-bottom-color: var(--ink); transform: translateY(-3px); }
[aria-sort='descending'] button::after { border-top-color: var(--ink); }
thead button:hover { text-decoration: underline; }
tbody tr { border-bottom: 1px solid var(--line); }
tbody tr:hover { background: var(--hover); }
tbody th { padding: 12px 18px 12px 0; text-align: left; font-weight: 600; }
tbody th a { display: block; text-decoration: none; font-size: 1.06rem; }
tbody th a:hover { text-decoration: underline; }
.pic { width: 104px; padding: 8px 18px 8px 0; }
.pic img { width: 76px; height: 68px; object-fit: contain; }
.value { padding: 0 22px 0 0; white-space: nowrap; font-size: 0.96rem; }
.value i { display: block; width: 100%; max-width: 110px; height: 5px; margin-top: 6px; background: linear-gradient(90deg, var(--ink) calc(var(--at) * 94% + 6%), var(--line) 0); }
.from { color: var(--soft); }
.none::before { content: ''; display: block; width: 10px; border-top: 1px solid var(--soft); }
.short { display: none; }
.act { text-align: right; white-space: nowrap; }
.gone { margin-right: 16px; color: var(--bad); font-weight: 600; }
.out img { filter: grayscale(1); opacity: 0.55; }

.pictures { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 36px 28px; align-items: end; padding-top: 14px; }
.pictures a { display: block; text-decoration: none; }
.pictures img { width: 100%; height: 190px; margin-bottom: 14px; object-fit: contain; object-position: 50% 100%; transition: transform 0.2s ease-out; }
.pictures a:hover img { transform: translateY(-5px); }

@media (max-width: 1180px) { .value--water, thead th:nth-child(6) { display: none; } }
@media (max-width: 960px) {
  .shop { display: block; }
  .filters { position: static; min-height: 0; max-height: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0 14px; padding: 20px var(--gutter) 12px; }
  .filters .field { grid-column: 1 / -1; margin-bottom: 12px; }
  .results { padding: 22px var(--gutter) 64px; }
}
@media (max-width: 760px) {
  .sort { display: flex; }
  .more { display: inline-flex; grid-column: 1 / -1; margin-bottom: 12px; }
  .filters:not(.open) :is(.pick, .check) { display: none; }
  thead { display: none; }
  table, tbody { display: block; }
  tbody tr { display: grid; grid-template-columns: 92px 1fr auto; align-items: center; padding: 10px 0; }
  .pic { width: auto; grid-row: span 2; padding: 0 14px 0 0; }
  tbody th { padding: 0 8px 0 0; }
  .value, .value i { display: none; }
  .value--price { display: block; padding: 0; text-align: right; }
  .short { display: block; margin-top: 3px; color: var(--soft); font-size: 0.86rem; font-weight: 400; }
  .act { grid-column: 2 / -1; text-align: left; }
  .pictures { grid-template-columns: 1fr 1fr; gap: 28px 18px; }
  .pictures img { height: 140px; }
}
</style>
