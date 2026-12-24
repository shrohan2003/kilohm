<script setup lang="ts">
import { ref } from 'vue'
import { PORTFOLIO_CONTACT } from '../data/site'
import { DELIVERY, FREE_FROM } from '../lib/bag'
import { taka } from '../lib/money'

const question = ref('')
const error = ref('')
const sent = ref(false)
function send() {
  error.value = question.value.trim().length < 5 ? 'Write a short question first.' : ''
  sent.value = !error.value
}
</script>

<template>
  <div class="page">
    <h1>Delivery and contact</h1>
    <div class="cols">
      <div>
        <table>
          <caption class="hidden">Delivery prices</caption>
          <thead><tr><th scope="col">Where</th><th scope="col">How long</th><th scope="col">Price</th></tr></thead>
          <tbody><tr v-for="d in DELIVERY" :key="d.name"><th scope="row">{{ d.name }}</th><td>{{ d.time }}</td><td class="num">{{ taka(d.price) }}</td></tr></tbody>
        </table>
        <p>Free from {{ taka(FREE_FROM) }}, everywhere.</p>
        <h2>If it does not work</h2>
        <p>Every product page says how long the warranty is. Send the part number and what happens when you switch it on. The first question will be whether it is charged.</p>
        <h2>If it does not fit</h2>
        <p>Sizes on this site are in millimetres and the ruler is real, so measure first. If it still does not fit, you have seven days.</p>
      </div>
      <form novalidate @submit.prevent="send">
        <h2>Ask something</h2>
        <div v-if="sent" role="status">
          <p>This form is part of the demo, so your question was not sent or saved. To reach the person who built the store, use the portfolio.</p>
          <a class="button" :href="PORTFOLIO_CONTACT">Contact Shanjidul</a>
        </div>
        <template v-else>
          <div class="field">
            <label for="question">Your question</label>
            <textarea id="question" v-model="question" rows="6" :aria-invalid="!!error || undefined" :aria-describedby="error ? 'question-error' : undefined"></textarea>
            <p v-if="error" id="question-error" class="field__error" role="alert">{{ error }}</p>
          </div>
          <button class="button">Send</button>
        </template>
      </form>
    </div>
  </div>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 40px clamp(32px, 7vw, 120px); margin-top: 30px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
th, td { padding: 13px 14px 13px 0; border-bottom: 1px solid var(--line); text-align: left; }
thead th { border-bottom: 2px solid var(--ink); }
h2 { font-size: 1.4rem; margin: 34px 0 8px; }
form { padding: 4px 28px 28px; background: var(--body); align-self: start; }
form h2 { margin: 24px 0 14px; }
form [role='status'] p { margin-bottom: 18px; }
@media (max-width: 860px) { .cols { grid-template-columns: 1fr; } form { padding: 0 18px 22px; } }
</style>
