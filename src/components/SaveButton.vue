<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '../data/products'
import { saved, toggle } from '../lib/bag'

const { product } = defineProps<{ product: Product }>()
const on = computed(() => saved.value.includes(product.slug))
</script>

<template>
  <button type="button" class="link" :aria-pressed="on" :aria-label="`Save ${product.name}`" @click="saved = toggle(saved, product.slug)">{{ on ? 'Saved' : 'Save' }}</button>
</template>
