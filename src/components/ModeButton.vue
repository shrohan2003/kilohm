<script setup lang="ts">
import { computed } from 'vue'
import { mode, setMode } from '../lib/mode'

const next = computed(() => (mode.value === 'night' ? 'day' : 'night'))
</script>

<template>
  <button type="button" class="mode" :aria-label="`Switch to ${next} mode`" :title="`Switch to ${next} mode`" @click="setMode(next)">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <template v-if="next === 'day'">
        <circle cx="12" cy="12" r="4.500" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100" />
      </template>
      <path v-else class="moon" d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />
    </svg>
    <span>{{ next === 'day' ? 'Day' : 'Night' }}</span>
  </button>
</template>

<style scoped>
.mode { gap: 8px; }
svg { width: 20px; height: 20px; fill: currentColor; stroke: currentColor; stroke-width: 2.200; stroke-linecap: round; }
.moon { stroke: none; }
@media (max-width: 1100px) { .mode { justify-content: center; min-width: 40px; } .mode span { display: none; } }
</style>
