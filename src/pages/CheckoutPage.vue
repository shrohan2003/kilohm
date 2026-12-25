<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseDialog from '../components/BaseDialog.vue'
import FormField from '../components/FormField.vue'
import OrderTotals from '../components/OrderTotals.vue'
import TemplateMessage from '../components/TemplateMessage.vue'
import { bag, DELIVERY, fill, type Zone } from '../lib/bag'
import { taka } from '../lib/money'
import { validate, type CheckoutForm, type Errors } from '../lib/validate'

const router = useRouter()
const lines = computed(() => fill(bag.value))
const zone = ref<Zone>('dhaka')
const payment = ref('cash')
/** Lives only in this component. It is never sent or saved. */
const form = reactive<CheckoutForm>({ name: '', phone: '', email: '', address: '', area: '' })
const errors = ref<Errors>({})
const tried = ref(false)
const finished = ref(false)

const check = () => tried.value && (errors.value = validate(form))
async function confirm() {
  tried.value = true
  errors.value = validate(form)
  const first = (['name', 'phone', 'email', 'address', 'area'] as const).find((key) => errors.value[key])
  if (!first) return void (finished.value = true)
  await nextTick()
  document.getElementById(first)?.focus()
}
function carryOn() {
  finished.value = false
  void router.push('/shop')
}
</script>

<template>
  <div class="page">
    <h1>Checkout</h1>
    <div v-if="!lines.length" class="empty">
      <p>Your bag is empty, so there is nothing to check out.</p>
      <RouterLink class="button" to="/shop">Open the shop</RouterLink>
    </div>
    <div v-else class="checkout">
      <form novalidate @submit.prevent="confirm" @input="nextTick(check)">
        <p class="page__intro">This is a demo. Made-up details are fine: nothing you type is sent or saved.</p>
        <fieldset>
          <legend>Who gets it</legend>
          <div class="pair">
            <FormField id="name" v-model="form.name" label="Full name" autocomplete="name" :error="errors.name" />
            <FormField id="phone" v-model="form.phone" label="Mobile number" type="tel" autocomplete="tel" :error="errors.phone" />
          </div>
          <FormField id="email" v-model="form.email" label="Email" type="email" autocomplete="email" optional :error="errors.email" />
        </fieldset>
        <fieldset>
          <legend>Where it goes</legend>
          <div class="pair">
            <FormField id="address" v-model="form.address" label="Address" autocomplete="street-address" :error="errors.address" />
            <FormField id="area" v-model="form.area" label="City or district" autocomplete="address-level2" :error="errors.area" />
          </div>
          <label v-for="(d, id) in DELIVERY" :key="id" class="option"><input v-model="zone" type="radio" name="zone" :value="id" /><b>{{ d.name }}</b><span>{{ d.time }}</span><span class="num">{{ taka(d.price) }}</span></label>
        </fieldset>
        <fieldset>
          <legend>How you pay</legend>
          <label class="option"><input v-model="payment" type="radio" name="payment" value="cash" /><b>Cash on delivery</b><span>Pay when it arrives</span></label>
          <label class="option"><input v-model="payment" type="radio" name="payment" value="mobile" /><b>Mobile banking</b><span>A real store would open the payment app here</span></label>
        </fieldset>
        <button class="button">Confirm order</button>
      </form>
      <section aria-labelledby="order-title">
        <h2 id="order-title">Your order</h2>
        <ul>
          <li v-for="l in lines" :key="l.slug + l.variant"><span class="num">{{ l.quantity }} ×</span><span>{{ l.product.name }}<small v-if="l.product.choice">{{ l.chosen.name }}</small></span><span class="num">{{ taka(l.total) }}</span></li>
        </ul>
        <OrderTotals :zone="zone" />
      </section>
    </div>
    <BaseDialog v-model="finished" title="This is a template"><TemplateMessage @continue="carryOn" /></BaseDialog>
  </div>
</template>

<style scoped>
.checkout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 40px clamp(32px, 6vw, 110px); }
fieldset { margin-top: 34px; padding-top: 18px; border-top: 2px solid var(--ink); }
legend { float: left; width: 100%; margin-bottom: 16px; padding: 0; font-size: 1.35rem; font-weight: 700; letter-spacing: -0.02em; }
legend + * { clear: both; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
.option { display: grid; grid-template-columns: 20px minmax(130px, auto) 1fr auto; align-items: center; gap: 4px 14px; min-height: 54px; border-bottom: 1px solid var(--line); cursor: pointer; }
.option span:not(.num) { color: var(--soft); }
form .button { min-width: 260px; margin-top: 30px; }
section { position: sticky; top: calc(var(--header) + 24px); align-self: start; padding: 26px; background: var(--body); }
ul { margin: 14px 0 10px; }
li { display: grid; grid-template-columns: 40px 1fr auto; gap: 8px; padding: 9px 0; border-bottom: 1px solid var(--grid); }
small { display: block; color: var(--soft); font-size: 0.92rem; }
@media (max-width: 960px) { .checkout { grid-template-columns: minmax(0, 1fr); } section { position: static; } }
@media (max-width: 560px) { .pair { grid-template-columns: 1fr; } .option { grid-template-columns: 20px 1fr auto; } .option span:not(.num) { grid-column: 2; grid-row: 2; } .option .num { grid-column: 3; grid-row: 1; } .option { padding: 10px 0; } form .button { width: 100%; } }
</style>
