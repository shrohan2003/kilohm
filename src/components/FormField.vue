<script setup lang="ts">
const { id, label, type = 'text', error, optional = false } = defineProps<{ id: string; label: string; type?: string; error?: string; optional?: boolean; autocomplete?: string }>()
const value = defineModel<string>({ required: true })
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }} <small v-if="optional">(optional)</small></label>
    <input :id="id" v-model="value" :type="type" :autocomplete="autocomplete" :aria-invalid="!!error || undefined" :aria-describedby="error ? `${id}-error` : undefined" />
    <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
  </div>
</template>
