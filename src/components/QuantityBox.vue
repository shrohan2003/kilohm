<script setup lang="ts">
const { name, max, min = 1 } = defineProps<{ name: string; max: number; min?: number }>()
const quantity = defineModel<number>({ required: true })
</script>

<template>
  <span class="box" role="group" :aria-label="`Quantity of ${name}`">
    <button type="button" aria-label="One less" :disabled="quantity <= min" @click="quantity--">−</button>
    <output class="num" aria-live="polite">{{ quantity }}</output>
    <button type="button" aria-label="One more" :disabled="quantity >= max" @click="quantity++">+</button>
  </span>
</template>

<style scoped>
.box { display: inline-flex; align-items: center; border: 2px solid var(--ink); background: var(--field); }
button { width: 44px; height: 44px; border: 0; background: none; font-size: 1.3rem; }
button:hover:not(:disabled) { background: var(--blue); color: var(--dark); }
button:disabled { color: var(--dash); cursor: not-allowed; }
output { min-width: 34px; text-align: center; font-weight: 600; }
</style>
