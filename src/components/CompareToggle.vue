<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '../data/products'
import { compared, MOST, toggleCompare } from '../lib/compare'

const { product } = defineProps<{ product: Product }>()
const on = computed(() => compared.value.includes(product.slug))
const full = computed(() => !on.value && compared.value.length >= MOST)
</script>

<template>
  <label :class="{ full }" :title="full ? `You can compare ${MOST} at a time` : undefined">
    <input type="checkbox" :checked="on" :disabled="full" @change="toggleCompare(product.slug)" />
    <span>Compare <span class="hidden">{{ product.name }}</span></span>
  </label>
</template>

<style scoped>
label { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; cursor: pointer; }
.full { color: var(--soft); cursor: not-allowed; }
</style>
