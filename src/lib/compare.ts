import sizes from '../data/pictures.json'
import { variantOf, type Product } from '../data/products'
import { parseSlugs, toggle } from './bag'
import { persisted } from './persisted'
import { sizeText, SPECS } from './specs'

export const MOST = 4
export const compared = persisted<string[]>('kilohm.compare', [], parseSlugs(MOST))
export function toggleCompare(slug: string) {
  if (compared.value.includes(slug) || compared.value.length < MOST) compared.value = toggle(compared.value, slug)
}

export interface Row {
  name: string
  cells: { text: string; best: boolean }[]
  /** Every product has the same value here. */
  same: boolean
}

/** One row for each thing at least one of the products has. The best value is marked when there is a clear winner. */
export function compareRows(items: Product[]): Row[] {
  const rows: Row[] = SPECS.map((spec) => {
    const values = items.map(spec.read)
    const known = values.filter((v) => v !== undefined)
    const best = spec.better === 'high' ? Math.max(...known) : spec.better === 'low' ? Math.min(...known) : NaN
    const clear = known.length > 1 && known.filter((v) => v === best).length < known.length
    return {
      name: spec.name,
      cells: values.map((v) => ({ text: v === undefined ? 'None' : spec.write(v), best: clear && v === best })),
      same: new Set(values).size === 1,
    }
  })
  const plain = (name: string, read: (p: Product) => string | undefined) => {
    const texts = items.map((p) => read(p) ?? 'None')
    rows.push({ name, cells: texts.map((text) => ({ text, best: false })), same: new Set(texts).size === 1 })
  }
  plain('Size', sizeText)
  plain('Connects by', (p) => p.links.join(', ') || undefined)
  for (const name of new Set(items.flatMap((p) => p.extra.map(([key]) => key)))) plain(name, (p) => p.extra.find(([key]) => key === name)?.[1])
  plain('In the box', (p) => p.inBox)
  return rows.filter((row) => row.cells.some((cell) => cell.text !== 'None'))
}

/** Width and height in millimetres of what the main picture shows. */
export function realSize(product: Product, picture = variantOf(product).picture) {
  const [w, h] = sizes[picture] as [number, number]
  const variant = product.variants.find((v) => v.picture === picture)
  if (!variant || variant.mm) {
    const width = variant?.mm ?? product.pictureMm
    return { width, height: (width * h) / w }
  }
  // Photos of the other variants are cropped a little differently, so they share the height of the first one.
  const [fw, fh] = sizes[product.variants[0].picture] as [number, number]
  const height = (product.pictureMm * fh) / fw
  return { width: (height * w) / h, height }
}

/** A round length for the ruler: 1, 2 or 5 times a power of ten, at most a third of the drawing. */
export function rulerLength(totalMm: number) {
  const power = 10 ** Math.floor(Math.log10(totalMm / 3))
  return [5, 2, 1].map((n) => n * power).find((n) => n <= totalMm / 3) ?? power
}
