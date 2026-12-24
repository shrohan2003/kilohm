<script setup lang="ts">
import { computed } from 'vue'
import { toBands } from '../lib/bands'

/** A part number as a small resistor. The colours are also written out for screen readers. */
const { part, big = false } = defineProps<{ part: number; big?: boolean }>()
const bands = computed(() => toBands(part))
</script>

<template>
  <span class="part" :class="{ 'part--big': big }">
    <svg viewBox="0 0 64 22" aria-hidden="true">
      <path class="wire" d="M0 11h64" />
      <path class="body" d="M8 4q4-4 9 0h30q5-4 9 0v14q-4 4-9 0H17q-5 4-9 0z" />
      <rect v-for="(band, i) in bands" :key="i" :class="`band band--${band}`" :x="19 + i * 9" y="3.500" width="5" height="15" />
    </svg>
    <span class="num"><span class="hidden">Part </span>{{ part }}</span>
  </span>
</template>

<style scoped>
.part { display: inline-flex; align-items: center; gap: 8px; font-size: 0.86rem; color: var(--soft); }
svg { width: 44px; height: 15px; flex: none; }
.part--big svg { width: 82px; height: 28px; }
.part--big { font-size: 1.05rem; }
.wire { stroke: var(--ink); stroke-width: 1.500; }
.body { fill: var(--blue); }
.band--black { fill: var(--black); } .band--brown { fill: var(--brown); } .band--red { fill: var(--red); } .band--orange { fill: var(--orange); } .band--yellow { fill: var(--yellow); }
.band--green { fill: var(--green); } .band--blue { fill: var(--blue-band); } .band--violet { fill: var(--violet); } .band--grey { fill: var(--grey); } .band--white { fill: var(--white); }
</style>
