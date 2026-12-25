<script setup lang="ts">
import { PORTFOLIO_CONTACT } from '../data/site'

/** Shown instead of placing an order. */
defineEmits<{ continue: [] }>()
</script>

<template>
  <svg viewBox="0 0 560 60" aria-hidden="true">
    <path fill="none" stroke="var(--ink)" stroke-width="3" d="M0 30h190M370 30h190M190 30l64-24" />
    <circle cx="190" cy="30" r="7" fill="var(--ink)" /><circle cx="370" cy="30" r="7" fill="var(--ink)" />
  </svg>
  <h2>This is just a template. You can have one made for your company.</h2>
  <p>The circuit ends here on purpose. No order was placed, and nothing you typed was sent or saved.</p>
  <a class="button" :href="PORTFOLIO_CONTACT">Get a store like this</a>
  <button type="button" class="link" @click="$emit('continue')">Continue browsing</button>
</template>

<style scoped>
svg { width: 100%; margin: 24px 0 18px; }
p { max-width: 48ch; margin: 12px 0 24px; }
.link { margin-left: 22px; }
@media (max-width: 480px) { .button { width: 100%; } .link { margin: 8px 0 0; } }
</style>
