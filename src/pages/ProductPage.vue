<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CompareToggle from '../components/CompareToggle.vue'
import PartBands from '../components/PartBands.vue'
import ProductPicture from '../components/ProductPicture.vue'
import QuantityBox from '../components/QuantityBox.vue'
import SaveButton from '../components/SaveButton.vue'
import ToScale from '../components/ToScale.vue'
import { categoryOf, findProduct, products, variantOf, type Picture } from '../data/products'
import { bag, quantityOf, setQuantity } from '../lib/bag'
import { taka } from '../lib/money'
import { place, sizeText, SPECS, standing } from '../lib/specs'
import { useUrlState } from '../lib/urlState'
import NotFoundPage from './NotFoundPage.vue'

const product = findProduct(useRoute().params.slug as string)
const [choice, setChoice] = useUrlState(
  (params) => ({ type: params.get('type') ?? '' }),
  ({ type }) => new URLSearchParams(type ? { type } : {}),
)
const variant = computed(() => product && variantOf(product, choice.type))
const extraPicture = ref<Picture>()
const quantity = ref(1)
const added = ref('')
watch(variant, () => {
  extraPicture.value = undefined
  quantity.value = 1
  added.value = ''
})

const line = computed(() => ({ slug: product?.slug ?? '', variant: variant.value?.id ?? '' }))
const free = computed(() => (variant.value?.stock ?? 0) - quantityOf(bag.value, line.value))
const need = findProduct(product?.needs)
const related = product ? products.filter((p) => p.category === product.category && p !== product) : []

/** Each measurement with its place among everything else in the shop. */
const measured = product
  ? SPECS.flatMap((spec) => {
      const value = spec.read(product)
      return value === undefined || spec.id === 'price' ? [] : [{ spec, text: spec.write(value), mine: place(spec, value), all: products.flatMap((p) => spec.read(p) ?? []).map((v) => place(spec, v)), standing: standing(spec, product) }]
    })
  : []

function add() {
  bag.value = setQuantity(bag.value, line.value, quantityOf(bag.value, line.value) + quantity.value)
  added.value = `${quantity.value} added.`
  quantity.value = 1
}
</script>

<template>
  <NotFoundPage v-if="!product || !variant" />
  <article v-else>
    <div class="top">
      <div class="stage">
        <ToScale :key="extraPicture ?? variant.picture" :items="[{ product, picture: extraPicture ?? variant.picture }]" :ratio="1.12" first />
        <div v-if="product.morePictures" class="thumbs">
          <button v-for="pic in [variant.picture, ...product.morePictures]" :key="pic" type="button" :aria-pressed="(extraPicture ?? variant.picture) === pic" :aria-label="pic === variant.picture ? 'Main picture' : 'Another side'" @click="extraPicture = pic === variant.picture ? undefined : pic">
            <ProductPicture :picture="pic" sizes="60px" />
          </button>
        </div>
      </div>

      <div class="buy">
        <PartBands :part="product.part" big />
        <h1>{{ product.name }}</h1>
        <p class="summary">{{ product.summary }}</p>
        <p class="price num" aria-live="polite">{{ taka(variant.price) }}</p>

        <fieldset v-if="product.choice" class="variants">
          <legend>{{ product.choice }}</legend>
          <label v-for="v in product.variants" :key="v.id" :class="{ gone: v.stock === 0 }">
            <input type="radio" name="variant" :value="v.id" :checked="v.id === variant.id" @change="setChoice({ type: v.id })" />
            <ProductPicture :picture="v.picture" sizes="48px" />
            <span>{{ v.name }}<small v-if="v.stock === 0">Sold out</small><small v-else-if="v.stock < 6">{{ v.stock }} left</small></span>
            <span class="num">{{ taka(v.price) }}</span>
          </label>
        </fieldset>

        <p v-if="variant.stock === 0" class="note note--bad">Sold out{{ product.choice ? ` in ${variant.name.toLowerCase()}` : '' }}. We do not know yet when it is back.</p>
        <p v-else-if="free <= 0" class="note">All {{ variant.stock }} we have are in your bag.</p>
        <div v-else class="add">
          <QuantityBox v-model="quantity" :name="product.name" :max="free" />
          <button type="button" class="button" @click="add">Add to bag</button>
        </div>
        <p v-if="!product.choice && variant.stock > 0 && variant.stock < 6" class="note">{{ variant.stock }} left</p>
        <p class="note" role="status"><template v-if="added">{{ added }} <RouterLink to="/bag">Open your bag</RouterLink></template></p>

        <p v-if="need" class="needs">Needs a <RouterLink :to="`/products/${need.slug}`">{{ need.name.toLowerCase() }}</RouterLink>, which is not in the box.</p>
        <div class="later"><CompareToggle :product="product" /><SaveButton :product="product" /></div>
      </div>
    </div>

    <section class="data" aria-labelledby="data-title">
      <h2 id="data-title">Measured against the shop</h2>
      <dl class="measured">
        <div v-for="m in measured" :key="m.spec.id">
          <dt>{{ m.spec.name }}</dt>
          <dd class="num">{{ m.text }}</dd>
          <dd class="line" aria-hidden="true"><i v-for="(at, i) in m.all" :key="i" :style="{ left: `${at * 100}%` }" /><b :style="{ left: `${m.mine * 100}%` }" /></dd>
          <dd class="standing">{{ m.standing }}</dd>
        </div>
      </dl>
      <dl class="plain">
        <div><dt>Size</dt><dd class="num">{{ sizeText(product) }}</dd></div>
        <div v-if="product.links.length"><dt>Connects by</dt><dd>{{ product.links.join(', ') }}</dd></div>
        <div v-for="[name, value] in product.extra" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div>
        <div><dt>In the box</dt><dd>{{ product.inBox }}</dd></div>
      </dl>
    </section>

    <section v-if="related.length" class="related" aria-labelledby="related-title">
      <h2 id="related-title">{{ categoryOf(product).name }}, same scale</h2>
      <ToScale :items="[product, ...related].map((p) => ({ product: p, picture: variantOf(p).picture }))" :ratio="2.6" />
      <ul>
        <li v-for="p in related" :key="p.slug"><RouterLink :to="`/products/${p.slug}`">{{ p.name }}</RouterLink> <span class="num">{{ taka(variantOf(p).price) }}</span></li>
      </ul>
    </section>
  </article>
</template>

<style scoped>
.top { display: grid; grid-template-columns: minmax(0, 7fr) minmax(360px, 5fr); }
.stage { position: relative; background: var(--body); padding-top: 34px; }
.stage :deep(figure) { max-width: 940px; margin: 0 auto; }
.stage :deep(figcaption) { background-color: transparent; }
.thumbs { position: absolute; top: 20px; left: var(--gutter); display: grid; gap: 8px; }
.thumbs button { display: grid; place-items: center; width: 68px; height: 68px; border: 2px solid transparent; background: var(--field); }
.thumbs [aria-pressed='true'] { border-color: var(--ink); }
.thumbs img { width: 54px; height: 54px; object-fit: contain; }
.buy { padding: clamp(24px, 3.4vw, 52px) var(--gutter) 48px clamp(20px, 3.4vw, 56px); }
h1 { margin: 10px 0 12px; font-size: clamp(2rem, 3.6vw, 3.2rem); }
.summary { max-width: 44ch; color: var(--soft); }
.price { margin: 18px 0 20px; font-size: 2rem; font-weight: 700; }
.variants { margin-bottom: 22px; }
.variants legend { padding: 0 0 8px; font-weight: 600; }
.variants legend + label { border-top: 1px solid var(--line); }
.variants label { display: grid; grid-template-columns: 22px 52px 1fr auto; align-items: center; gap: 12px; min-height: 60px; padding: 4px 10px 4px 0; border-bottom: 1px solid var(--line); cursor: pointer; }
.variants label:hover { background: var(--hover); }
.variants label:has(:checked) { background: var(--body); box-shadow: -10px 0 0 var(--body); }
.variants img { width: 52px; height: 48px; object-fit: contain; }
.variants small { margin-left: 10px; color: var(--bad); font-size: 0.9rem; }
.gone img { filter: grayscale(1); opacity: 0.5; }
.add { display: flex; flex-wrap: wrap; gap: 12px; }
.add .button { flex: 1; min-width: 180px; }
.note { min-height: 1.5em; margin-top: 10px; }
.note--bad { color: var(--bad); font-weight: 600; }
.needs { margin: 8px 0; padding: 12px 16px; background: var(--body); }
.later { display: flex; gap: 28px; margin-top: 6px; }

.data { display: grid; grid-template-columns: minmax(0, 7fr) minmax(300px, 5fr); gap: 12px clamp(28px, 5vw, 88px); padding: clamp(48px, 7vw, 96px) var(--gutter); }
.data h2 { grid-column: 1 / -1; }
.measured div { display: grid; grid-template-columns: 140px 150px 1fr; align-items: center; gap: 0 18px; padding: 15px 0; border-bottom: 1px solid var(--line); }
dt { font-weight: 600; }
.line { position: relative; height: 22px; border-bottom: 2px solid var(--ink); }
.line i, .line b { position: absolute; bottom: 0; width: 1px; height: 9px; background: var(--dash); }
.line b { width: 10px; height: 20px; margin-left: -5px; background: var(--blue); border: 2px solid var(--ink); border-bottom: 0; }
.standing { grid-column: 3; padding-top: 4px; color: var(--soft); font-size: 0.92rem; }
.plain div { display: grid; grid-template-columns: 130px 1fr; gap: 18px; padding: 13px 0; border-bottom: 1px solid var(--line); }

.related { padding: 0 var(--gutter) 96px; }
.related h2 { margin-bottom: 20px; }
.related ul { display: flex; flex-wrap: wrap; gap: 4px 36px; margin-top: 14px; }
.related li { min-height: 44px; }
.related a { font-weight: 600; }
@media (max-width: 960px) {
  .top, .data { grid-template-columns: minmax(0, 1fr); }
  .thumbs { top: 12px; }
  .thumbs button { width: 54px; height: 54px; } .thumbs img { width: 42px; height: 42px; }
}
@media (max-width: 560px) { .measured div { grid-template-columns: 1fr auto; gap: 4px 18px; } .line, .standing { grid-column: 1 / -1; } .plain div { grid-template-columns: 104px 1fr; } }
</style>
