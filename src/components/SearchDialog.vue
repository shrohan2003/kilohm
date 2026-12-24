<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { priceFrom, products, variantOf } from '../data/products'
import { matches } from '../lib/filters'
import { taka } from '../lib/money'
import BaseDialog from './BaseDialog.vue'
import PartBands from './PartBands.vue'
import ProductPicture from './ProductPicture.vue'

const open = defineModel<boolean>({ required: true })
const router = useRouter()
const query = ref('')
const found = computed(() => (query.value.trim() ? products.filter((p) => matches(p, query.value)) : []))
watch(open, () => (query.value = ''))

function showAll() {
  open.value = false
  void router.push({ path: '/shop', query: query.value.trim() ? { q: query.value.trim() } : {} })
}
</script>

<template>
  <BaseDialog v-model="open" title="Search">
    <form role="search" @submit.prevent="showAll">
      <div class="field">
        <label for="search">Name, part number or colour bands</label>
        <input id="search" v-model="query" type="search" autocomplete="off" autofocus placeholder="usb, 220 or red red black" />
      </div>
      <p aria-live="polite">
        <template v-if="found.length">{{ found.length }} found</template>
        <template v-else-if="query.trim()">Nothing matches “{{ query.trim() }}”.</template>
      </p>
      <ul v-if="found.length">
        <li v-for="p in found.slice(0, 5)" :key="p.slug">
          <ProductPicture :picture="variantOf(p).picture" sizes="52px" />
          <RouterLink :to="`/products/${p.slug}`" @click="open = false">{{ p.name }}</RouterLink>
          <PartBands :part="p.part" />
          <span class="num">{{ taka(priceFrom(p)) }}</span>
        </li>
      </ul>
      <button v-if="found.length" class="button">Show all in the shop</button>
    </form>
  </BaseDialog>
</template>

<style scoped>
ul { margin: 10px 0 20px; border-top: 1px solid var(--line); }
li { display: grid; grid-template-columns: 52px 1fr auto 72px; align-items: center; gap: 14px; min-height: 64px; border-bottom: 1px solid var(--line); }
li img { width: 52px; height: 48px; object-fit: contain; }
li > .num { text-align: right; }
@media (max-width: 520px) { li { grid-template-columns: 52px 1fr 72px; } li .part { display: none; } }
</style>
