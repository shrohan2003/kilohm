import { products, type Product } from '../data/products'
import { specOf, type Spec } from './specs'

export interface Point {
  product: Product
  /** True position, 0 to 100 from the left and from the bottom. */
  x: number
  y: number
  /** Where the picture stands after being moved off its neighbours. */
  px: number
  py: number
}
export interface Tick {
  at: number
  label: string
  value: number
}
interface Axis {
  at: (value: number) => number
  ticks: Tick[]
}

/** A logarithmic axis with ticks at 1, 2 and 5, with a little room at both ends. */
export function axis(spec: Spec, items: Product[]): Axis {
  const values = items.map(spec.read).filter((v) => v !== undefined)
  const low = Math.log10(Math.min(...values))
  const high = Math.log10(Math.max(...values))
  const pad = Math.max((high - low) * 0.07, 0.04)
  const at = (value: number) => ((Math.log10(value) - low + pad) / (high - low + pad * 2)) * 100
  const ticks: Tick[] = []
  for (let power = Math.floor(low - pad); power <= Math.ceil(high + pad); power++) {
    for (const step of [1, 2, 5]) {
      const value = step * 10 ** power
      const spot = at(value)
      if (spot >= 0 && spot <= 100) ticks.push({ at: spot, value, label: spec.write(value) })
    }
  }
  return { at, ticks }
}

/**
 * Puts every product at its price and `up` value, then moves the pictures apart
 * until none overlap. `w` and `h` are the picture size in percent of the chart.
 * The same input always gives the same chart, so the server and the browser agree.
 */
export function layout(up: Spec, w: number, h: number, all = products): { points: Point[]; x: Axis; y: Axis } {
  const price = specOf('price')!
  const items = all.filter((p) => up.read(p) !== undefined)
  const x = axis(price, items)
  const y = axis(up, items)
  const points = items.map((product) => {
    const px = x.at(price.read(product)!)
    const py = y.at(up.read(product)!)
    return { product, x: px, y: py, px, py }
  })
  const inside = (value: number, size: number) => Math.min(100 - size / 2, Math.max(size / 2, value))
  for (let round = 0; round < 1000; round++) {
    let moved = false
    points.forEach((a, i) => {
      for (const b of points.slice(i + 1)) {
        const dx = b.px - a.px
        const dy = b.py - a.py
        const ox = w - Math.abs(dx)
        const oy = h - Math.abs(dy)
        if (ox <= 0.01 || oy <= 0.01) continue
        moved = true
        // Move along the side with the smaller overlap, half each. In a crowded
        // corner that can go back and forth for ever, so later rounds use both sides.
        const sideways = ox / w < oy / h
        if (sideways || round > 120) {
          const push = (ox / 2 + 0.02) * (dx < 0 ? -1 : 1) * (sideways ? 1 : 0.3)
          a.px -= push
          b.px += push
        }
        if (!sideways || round > 120) {
          const push = (oy / 2 + 0.02) * (dy < 0 ? -1 : 1) * (sideways ? 0.3 : 1)
          a.py -= push
          b.py += push
        }
      }
    })
    for (const p of points) {
      p.px = inside(p.px, w)
      p.py = inside(p.py, h)
    }
    if (!moved) break
  }
  return { points, x, y }
}
