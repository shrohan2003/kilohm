import { inStock, priceFrom, products, type Product } from '../data/products'
import { taka } from './money'

/** Something every product can be measured, sorted, filtered and compared by. */
export interface Spec {
  id: 'price' | 'weight' | 'battery' | 'charging' | 'water' | 'power' | 'warranty'
  name: string
  read: (product: Product) => number | undefined
  write: (value: number) => string
  /** Which end is better, when there is one. */
  better?: 'high' | 'low'
}

const hours = (h: number) => {
  if (h < 1) return `${Math.round(h * 60)} min`
  if (h < 48) return `${h} h`
  if (h < 24 * 60) return `${Math.round(h / 24)} days`
  return h < 24 * 365 ? `${Math.round(h / 730)} months` : `${Math.round(h / 8760)} ${Math.round(h / 8760) === 1 ? 'year' : 'years'}`
}
const WATER = ['None', 'Drips', 'Drips', 'Light rain', 'Splashes', 'Jets', 'Strong jets', '1 m for 30 min', 'Diving']

export const SPECS: Spec[] = [
  { id: 'price', name: 'Price', read: priceFrom, write: taka, better: 'low' },
  { id: 'weight', name: 'Weight', read: (p) => p.weight, write: (g) => (g < 1000 ? `${Math.round(g)} g` : `${+(g / 1000).toFixed(2)} kg`), better: 'low' },
  { id: 'battery', name: 'Battery life', read: (p) => p.battery, write: hours, better: 'high' },
  { id: 'charging', name: 'Charging time', read: (p) => p.charging, write: hours, better: 'low' },
  { id: 'water', name: 'Water', read: (p) => p.water, write: (n) => `IPX${n}, ${WATER[n]!.toLowerCase()}`, better: 'high' },
  { id: 'power', name: 'Power', read: (p) => p.power, write: (w) => `${w} W` },
  { id: 'warranty', name: 'Warranty', read: (p) => p.warranty, write: (m) => (m === 1 ? '1 month' : m < 24 ? `${m} months` : `${m / 12} years`), better: 'high' },
]
export const specOf = (id: string) => SPECS.find((s) => s.id === id)

export const sizeText = ({ body: [w, h, d] }: Product) => `${w} × ${h} × ${d} mm`

/** Where a product stands among everything in the shop: 0 is the lowest value, 1 the highest. Battery life runs from 3 hours to 2 years, so the scale is logarithmic. */
export function place(spec: Spec, value: number, among = products) {
  const values = among.map(spec.read).filter((v) => v !== undefined)
  const low = Math.min(...values)
  const high = Math.max(...values)
  return low === high ? 0.5 : (Math.log(value) - Math.log(low)) / (Math.log(high) - Math.log(low))
}

/** "Lighter than 18 of 23", in words that fit the spec. */
export function standing(spec: Spec, product: Product): string | undefined {
  const mine = spec.read(product)
  if (mine === undefined) return
  const others = products.filter((p) => p !== product).map(spec.read).filter((v) => v !== undefined)
  const beaten = others.filter((v) => (spec.better === 'low' ? v > mine : v < mine)).length
  const word = { price: 'Cheaper', weight: 'Lighter', battery: 'Longer', charging: 'Faster', water: 'Tougher', power: 'Stronger', warranty: 'Longer' }[spec.id]
  return `${word} than ${beaten} of ${others.length}`
}

export const stockNote = (product: Product) => (inStock(product) ? undefined : 'Sold out')
