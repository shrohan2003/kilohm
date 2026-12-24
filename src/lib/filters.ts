import { CATEGORIES, inStock, type CategoryId, type Link, type Product } from '../data/products'
import { fromBands } from './bands'
import { specOf, type Spec } from './specs'

export const LINKS: Link[] = ['Bluetooth', 'USB', '3.5 mm jack', '2.4 GHz radio']
export const VIEWS = ['table', 'pictures'] as const
export type View = (typeof VIEWS)[number]
export type SortKey = Spec['id'] | 'part' | 'name'

export interface Filters {
  q: string
  category: CategoryId | ''
  link: Link | ''
  /** Highest price, 0 for no limit. */
  max: number
  /** Shortest battery life in hours, 0 for any. */
  battery: number
  /** Lowest water rating, 0 for any. */
  water: number
  stock: boolean
  sort: SortKey
  down: boolean
  view: View
}
export const NONE: Filters = { q: '', category: '', link: '', max: 0, battery: 0, water: 0, stock: false, sort: 'part', down: false, view: 'table' }

const oneOf = <T extends string>(list: readonly T[], value: string | null | undefined): T | undefined => list.find((item) => item === value)
const SORTS: SortKey[] = ['part', 'name', 'price', 'weight', 'battery', 'charging', 'water', 'power', 'warranty']
const amount = (value: string | null) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function readFilters(params: URLSearchParams): Filters {
  const [sort, way] = (params.get('sort') ?? '').split('-')
  return {
    q: params.get('q')?.slice(0, 60) ?? '',
    category: oneOf(CATEGORIES.map((c) => c.id), params.get('category')) ?? '',
    link: oneOf(LINKS, params.get('link')) ?? '',
    max: amount(params.get('max')),
    battery: amount(params.get('battery')),
    water: Math.min(amount(params.get('water')), 8),
    stock: params.get('stock') === '1',
    sort: oneOf(SORTS, sort) ?? 'part',
    down: way === 'down',
    view: oneOf(VIEWS, params.get('view')) ?? 'table',
  }
}

export function writeFilters(f: Filters) {
  const params = new URLSearchParams()
  for (const key of ['q', 'category', 'link', 'max', 'battery', 'water'] as const) if (f[key]) params.set(key, String(f[key]))
  if (f.stock) params.set('stock', '1')
  if (f.sort !== 'part' || f.down) params.set('sort', f.down ? `${f.sort}-down` : f.sort)
  if (f.view !== 'table') params.set('view', f.view)
  return params
}

const text = (p: Product) =>
  [p.name, p.category, p.summary, p.part, ...p.links, ...p.variants.map((v) => v.name), ...p.extra.flat()].join(' ').toLowerCase()

/** Finds words, a part number ("220") or its colour bands ("red red black"). */
export function matches(product: Product, query: string) {
  const words = query.toLowerCase().trim().split(/[\s,]+/).filter(Boolean)
  const part = fromBands(words)
  if (part !== undefined) return product.part === part
  const all = text(product)
  return words.every((word) => all.includes(word))
}

export function applyFilters(products: Product[], f: Filters) {
  const price = specOf('price')!
  const found = products.filter(
    (p) =>
      matches(p, f.q) &&
      (!f.category || p.category === f.category) &&
      (!f.link || p.links.includes(f.link)) &&
      (!f.max || price.read(p)! <= f.max) &&
      (!f.battery || (p.battery ?? 0) >= f.battery) &&
      (!f.water || (p.water ?? 0) >= f.water) &&
      (!f.stock || inStock(p)),
  )
  const spec = specOf(f.sort)
  const way = f.down ? -1 : 1
  return found.sort((a, b) => {
    if (f.sort === 'name') return way * a.name.localeCompare(b.name)
    if (!spec) return way * (a.part - b.part)
    const [x, y] = [spec.read(a), spec.read(b)]
    // Products without a value always go last, whichever way the list runs.
    if (x === undefined || y === undefined) return x === y ? a.part - b.part : x === undefined ? 1 : -1
    return way * (x - y) || a.part - b.part
  })
}
