<script setup lang="ts">
import { computed, reactive } from 'vue'
import ProductPicture from '../components/ProductPicture.vue'
import { CATEGORIES, products, variantOf } from '../data/products'
import { COLOURS, type Colour } from '../lib/bands'

const bands = reactive<[Colour, Colour, Colour]>(['red', 'orange', 'black'])
const part = computed(() => bands.map((b) => COLOURS.indexOf(b)).join(''))
const found = computed(() => products.find((p) => p.part === Number(part.value)))
const category = computed(() => CATEGORIES.find((c) => String(c.digit) === part.value[0]))
const PLACES = ['First band', 'Second band', 'Third band']
</script>

<template>
  <div class="page">
    <h1>Every part number is a resistor</h1>
    <p class="page__intro">Resistors are too small to print numbers on, so they wear coloured rings instead. Each colour is a digit. Our part numbers use the same code: the first ring is the category, the other two are the product.</p>

    <section class="reader" aria-labelledby="reader-title">
      <h2 id="reader-title">Turn the rings</h2>
      <div class="wire">
        <div class="resistor">
          <label v-for="(place, i) in PLACES" :key="place" :class="`ring ring--${bands[i]}`">
            <span class="hidden">{{ place }}</span>
            <select v-model="bands[i]"><option v-for="(c, digit) in COLOURS" :key="c" :value="c">{{ digit }} {{ c }}</option></select>
          </label>
        </div>
      </div>
      <p class="answer" aria-live="polite">
        <b class="num">{{ part }}</b>
        <template v-if="found"><ProductPicture :picture="variantOf(found).picture" sizes="90px" /><RouterLink :to="`/products/${found.slug}`">{{ found.name }}</RouterLink></template>
        <span v-else>{{ category ? `In ${category.name.toLowerCase()}, but we have nothing with this number.` : 'We have nothing with this number.' }}</span>
      </p>
    </section>

    <section class="code" aria-labelledby="code-title">
      <h2 id="code-title">The code</h2>
      <ol>
        <li v-for="(c, digit) in COLOURS" :key="c"><i :class="`ring--${c}`"></i><b class="num">{{ digit }}</b><span>{{ c }}</span><small>{{ CATEGORIES.find((x) => x.digit === digit)?.name ?? 'Not used' }}</small></li>
      </ol>
    </section>

    <section class="name" aria-labelledby="name-title">
      <h2 id="name-title">And the name?</h2>
      <p>One kilohm is a thousand ohms. On a resistor it reads brown, black, red, which are the three rings in our logo. Kilohm itself is an invented store, so you will only find it on this website.</p>
      <RouterLink class="button" to="/shop">Open the shop</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.page { padding-left: 0; padding-right: 0; }
.page > h1, .page__intro, section { margin-left: var(--gutter); margin-right: var(--gutter); }
.page > h1 { max-width: 15ch; }
.reader { margin: clamp(36px, 5vw, 64px) 0 0; padding: 32px var(--gutter) 28px; background: var(--body); }
.wire { margin: 26px calc(var(--gutter) * -1) 22px; padding: 0 clamp(20px, 12vw, 200px); background: linear-gradient(var(--ink), var(--ink)) 0 50% / 100% 6px no-repeat; }
.resistor { display: flex; justify-content: center; gap: clamp(14px, 5vw, 84px); height: clamp(170px, 24vw, 300px); padding: 0 clamp(26px, 8vw, 130px); border-radius: clamp(34px, 5vw, 70px); background: var(--blue); }
.ring { position: relative; display: flex; align-items: center; justify-content: center; width: clamp(54px, 9vw, 120px); transition: background 0.2s; }
.ring select { width: calc(100% + 22px); margin: 0 -11px; padding: 6px 4px; font-size: 0.95rem; flex: none; }
.ring--black { background: var(--black); } .ring--brown { background: var(--brown); } .ring--red { background: var(--red); } .ring--orange { background: var(--orange); } .ring--yellow { background: var(--yellow); }
.ring--green { background: var(--green); } .ring--blue { background: var(--blue-band); } .ring--violet { background: var(--violet); } .ring--grey { background: var(--grey); } .ring--white { background: var(--white); }
.answer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 26px; min-height: 92px; font-size: 1.2rem; }
.answer b { font-size: 3rem; line-height: 1; }
.answer img { width: 90px; height: 84px; object-fit: contain; }
.code { padding-top: clamp(48px, 7vw, 96px); }
.code ol { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0 24px; margin-top: 18px; }
.code li { display: grid; grid-template-columns: 22px 26px 1fr; align-items: center; gap: 0 10px; padding: 14px 0; border-bottom: 1px solid var(--line); }
.code i { width: 22px; height: 44px; border: 1px solid var(--ink); grid-row: span 2; }
.code b { font-size: 1.5rem; }
.code small { grid-column: 3; color: var(--soft); font-size: 0.92rem; }
.code b { grid-row: span 2; }
.name { max-width: 60ch; padding-top: clamp(48px, 7vw, 96px); }
.name p { margin: 12px 0 24px; }
@media (max-width: 640px) {
  .wire { padding: 0 12px; }
  .resistor { gap: 48px; padding: 0 16px; }
  .ring select { width: 102px; margin: 0 -24px; }
}
@media (max-width: 345px) { .resistor { gap: 30px; padding: 0 6px; } .ring { width: 48px; } .ring select { width: 88px; margin: 0 -20px; font-size: 0.86rem; } }
@media (max-width: 960px) { .code ol { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 14px; } }
@media (max-width: 345px) { .code ol { grid-template-columns: minmax(0, 1fr); } }
</style>
