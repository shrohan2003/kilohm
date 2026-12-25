<script setup lang="ts">
import { computed } from 'vue'
import { asset } from '../lib/asset'
import sizes from '../data/pictures.json'
import type { Picture } from '../data/products'

/** A transparent cutout in three sizes. `alt` stays empty when the name is written next to it. */
const { picture, alt = '', sizes: shown = '110px', eager = false, first = false } = defineProps<{ picture: Picture; alt?: string; sizes?: string; eager?: boolean; first?: boolean }>()
const width = computed(() => sizes[picture][0])
const height = computed(() => sizes[picture][1])
/** srcset needs widths, but the files are limited by their longest side. */
const srcset = computed(() => {
  const ratio = Math.min(1, width.value! / height.value!)
  const long = Math.max(width.value!, height.value!)
  return [220, 560, 1100].map((s) => `${asset(`/p/${picture}-${s}.avif`)} ${Math.round(Math.min(s, long) * ratio)}w`).join(', ')
})
</script>

<template>
  <img :src="asset(`/p/${picture}-560.avif`)" :srcset="srcset" :sizes="shown" :width="width" :height="height" :alt="alt" :loading="eager || first ? 'eager' : 'lazy'" :fetchpriority="first ? 'high' : undefined" decoding="async" />
</template>

<style scoped>
img { filter: var(--rim); }
</style>
