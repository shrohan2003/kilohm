<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'

/** Uses the browser's own <dialog>, which handles focus, Escape and the backdrop. */
const { title } = defineProps<{ title: string }>()
const open = defineModel<boolean>({ required: true })
const dialog = useTemplateRef('dialog')

watch(open, (now) => {
  if (now && !dialog.value?.open) dialog.value?.showModal()
  if (!now && dialog.value?.open) dialog.value.close()
})
</script>

<template>
  <dialog ref="dialog" :aria-label="title" @close="open = false" @click.self="open = false">
    <div v-if="open" class="inner">
      <button type="button" class="link close" @click="open = false">Close</button>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(680px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); padding: 0; border: 2px solid var(--ink); background: var(--paper); color: inherit; }
dialog::backdrop { background: rgb(15 22 27 / 0.55); }
dialog[open] { animation: in 0.2s ease-out; }
@keyframes in { from { opacity: 0; transform: translateY(10px); } }
.inner { position: relative; padding: clamp(22px, 4vw, 36px); }
.close { position: absolute; top: 10px; right: 20px; }
</style>
