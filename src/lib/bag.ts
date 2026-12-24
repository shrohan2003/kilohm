import { computed } from 'vue'
import { findProduct, variantOf, type Product, type Variant } from '../data/products'
import { persisted } from './persisted'

export interface Line {
  slug: string
  variant: string
  quantity: number
}
export interface FullLine extends Line {
  product: Product
  chosen: Variant
  total: number
}

export const DELIVERY = { dhaka: { name: 'Dhaka', time: '1 to 2 days', price: 70 }, outside: { name: 'Outside Dhaka', time: '2 to 5 days', price: 130 } }
export type Zone = keyof typeof DELIVERY
export const FREE_FROM = 3000

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const clamp = (variant: Variant, quantity: number) => Math.min(variant.stock, Math.max(0, Math.floor(quantity)))

/** Keeps only lines that still make sense, because products and stock can change between visits. */
export function parseBag(saved: unknown): Line[] {
  if (!Array.isArray(saved)) return []
  return saved.flatMap((line) => {
    if (!isRecord(line) || typeof line.slug !== 'string' || typeof line.quantity !== 'number') return []
    const variant = findProduct(line.slug)?.variants.find((v) => v.id === line.variant)
    const quantity = variant ? clamp(variant, line.quantity) : 0
    return variant && quantity > 0 ? [{ slug: line.slug, variant: variant.id, quantity }] : []
  })
}

const same = (a: Pick<Line, 'slug' | 'variant'>, b: Pick<Line, 'slug' | 'variant'>) => a.slug === b.slug && a.variant === b.variant

export function setQuantity(lines: Line[], line: Pick<Line, 'slug' | 'variant'>, quantity: number): Line[] {
  const product = findProduct(line.slug)
  if (!product) return lines
  const next = clamp(variantOf(product, line.variant), quantity)
  if (next === 0) return lines.filter((l) => !same(l, line))
  return lines.some((l) => same(l, line)) ? lines.map((l) => (same(l, line) ? { ...l, quantity: next } : l)) : [...lines, { slug: line.slug, variant: line.variant, quantity: next }]
}
export const quantityOf = (lines: Line[], line: Pick<Line, 'slug' | 'variant'>) => lines.find((l) => same(l, line))?.quantity ?? 0

export const fill = (lines: Line[]): FullLine[] =>
  lines.flatMap((line) => {
    const product = findProduct(line.slug)
    if (!product) return []
    const chosen = variantOf(product, line.variant)
    return [{ ...line, product, chosen, total: chosen.price * line.quantity }]
  })

export function totals(lines: Line[], zone: Zone = 'dhaka') {
  const subtotal = fill(lines).reduce((sum, l) => sum + l.total, 0)
  const delivery = subtotal === 0 || subtotal >= FREE_FROM ? 0 : DELIVERY[zone].price
  return { subtotal, delivery, total: subtotal + delivery, untilFree: Math.max(0, FREE_FROM - subtotal) }
}

/** Things in the bag that will not work alone, with what they are missing. A charger needs a cable, for example. */
export function missing(lines: Line[]) {
  const slugs = new Set(lines.map((l) => l.slug))
  return [...slugs].flatMap((slug) => {
    const product = findProduct(slug)
    const need = findProduct(product?.needs)
    return product && need && !slugs.has(need.slug) ? [{ product, need }] : []
  })
}

export const parseSlugs = (limit: number) => (saved: unknown) =>
  Array.isArray(saved) ? [...new Set(saved.filter((s): s is string => typeof s === 'string' && !!findProduct(s)))].slice(0, limit) : []

export const bag = persisted<Line[]>('kilohm.bag', [], parseBag)
export const saved = persisted<string[]>('kilohm.wishlist', [], parseSlugs(100))
export const count = computed(() => bag.value.reduce((sum, l) => sum + l.quantity, 0))
export const toggle = (list: string[], slug: string) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug])
