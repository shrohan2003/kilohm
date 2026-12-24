<script setup lang="ts">
import { computed } from 'vue'
import { bag, DELIVERY, totals, type Zone } from '../lib/bag'
import { taka } from '../lib/money'

const { zone = 'dhaka' } = defineProps<{ zone?: Zone }>()
const sums = computed(() => totals(bag.value, zone))
</script>

<template>
  <dl>
    <div><dt>Products</dt><dd class="num">{{ taka(sums.subtotal) }}</dd></div>
    <div><dt>{{ DELIVERY[zone].name }} delivery</dt><dd class="num">{{ sums.delivery ? taka(sums.delivery) : 'Free' }}</dd></div>
    <div class="total"><dt>Total</dt><dd class="num">{{ taka(sums.total) }}</dd></div>
  </dl>
  <p v-if="sums.untilFree">{{ taka(sums.untilFree) }} more and delivery is free.</p>
</template>

<style scoped>
div { display: flex; justify-content: space-between; gap: 20px; padding: 8px 0; }
.total { margin-top: 6px; border-top: 2px solid var(--ink); font-size: 1.3rem; font-weight: 700; }
p { color: var(--soft); }
</style>
