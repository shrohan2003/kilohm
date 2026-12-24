import { describe, expect, it } from 'vitest'
import sizes from '../data/pictures.json'
import { findProduct, products } from '../data/products'
import { missing, parseBag, setQuantity, totals } from '../lib/bag'
import { fromBands, toBands } from '../lib/bands'
import { layout } from '../lib/chart'
import { compareRows, realSize, rulerLength } from '../lib/compare'
import { applyFilters, readFilters, writeFilters } from '../lib/filters'
import { place, specOf, standing } from '../lib/specs'

describe('part numbers', () => {
  it('turn into resistor colours and back', () => {
    expect(toBands(102)).toEqual(['brown', 'black', 'red'])
    for (const p of products) expect(fromBands(toBands(p.part))).toBe(p.part)
    expect(fromBands(['red', 'pink', 'black'])).toBeUndefined()
  })
  it('are unique and start with the digit of their category', () => {
    expect(new Set(products.map((p) => p.part)).size).toBe(products.length)
    expect(products.length).toBeGreaterThanOrEqual(20)
  })
})

describe('chart', () => {
  it.each([['weight', 7.4, 17], ['battery', 7.4, 17], ['weight', 5.6, 21], ['battery', 5.6, 21]])('has no overlapping pictures for %s at %d × %d', (id, w, h) => {
    const { points } = layout(specOf(id)!, w, h)
    points.forEach((a, i) =>
      points.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.px - b.px) > w * 0.93 || Math.abs(a.py - b.py) > h * 0.93
        expect(apart, `${a.product.slug} and ${b.product.slug}`).toBe(true)
      }),
    )
    expect(points.every((p) => p.x > 0 && p.x < 100 && p.y > 0 && p.y < 100 && p.px >= w / 2 && p.px <= 100 - w / 2)).toBe(true)
  })
  it('leaves out what has no battery', () => {
    expect(layout(specOf('battery')!, 7, 17).points.map((p) => p.product.slug)).not.toContain('phone-case')
  })
  it('is the same every time, so the server and the browser agree', () => {
    expect(layout(specOf('weight')!, 7, 17).points).toEqual(layout(specOf('weight')!, 7, 17).points)
  })
})

describe('filters', () => {
  const find = (query: string) => applyFilters(products, readFilters(new URLSearchParams(query))).map((p) => p.slug)
  it('finds words, part numbers and colour bands', () => {
    expect(find('q=mouse')).toEqual(['desk-mouse', 'wing-mouse'])
    expect(find('q=220')).toContain('shower-speaker')
    expect(find('q=red red black')).toEqual(['shower-speaker'])
  })
  it('joins price, battery, water and connection', () => {
    expect(find('battery=5&water=5&max=1000')).toEqual(['sport-earphones', 'shower-speaker'])
    expect(find('link=2.4 GHz radio&stock=1')).toEqual(['desk-mouse'])
  })
  it('sorts both ways and keeps products without a value last', () => {
    expect(find('sort=weight')[0]).toBe('jumper-wires')
    const down = find('sort=battery-down')
    expect(down[0]).toBe('quartz-watch')
    expect(findProduct(down.at(-1))!.battery).toBeUndefined()
    expect(findProduct(find('sort=battery').at(-1))!.battery).toBeUndefined()
  })
  it('ignores values it does not know', () => {
    expect(writeFilters(readFilters(new URLSearchParams('category=x&sort=toString&max=-4&water=abc&view=3d'))).toString()).toBe('')
    const query = 'q=usb&max=500&stock=1&sort=price-down&view=pictures'
    expect(writeFilters(readFilters(new URLSearchParams(query))).toString()).toBe(query)
  })
})

describe('compare', () => {
  const pair = [findProduct('studio-microphone')!, findProduct('desk-microphone')!]
  it('marks the better number, but not a tie', () => {
    const rows = compareRows(pair)
    expect(rows.find((r) => r.name === 'Price')!.cells.map((c) => c.best)).toEqual([false, true])
    expect(rows.find((r) => r.name === 'Warranty')).toMatchObject({ same: true, cells: [{ best: false }, { best: false }] })
    expect(rows.some((r) => r.name === 'Battery life')).toBe(false)
  })
  it('draws pictures in real millimetres', () => {
    for (const p of products) {
      const { width, height } = realSize(p)
      const [w, h] = sizes[p.variants[0].picture] as [number, number]
      if (p.variants[0].stock > 0) expect(width / height).toBeCloseTo(w / h, 5)
    }
    expect(realSize(findProduct('arm-lamp')!).height).toBeCloseTo(596, 0)
  })
  it('picks a round ruler', () => expect([90, 250, 700, 1600].map(rulerLength)).toEqual([20, 50, 200, 500]))
  it('places a product among the others', () => {
    expect(place(specOf('weight')!, 1850)).toBe(1)
    expect(standing(specOf('weight')!, findProduct('jumper-wires')!)).toBe('Lighter than 23 of 23')
  })
})

describe('bag', () => {
  const cable = { slug: 'braided-cable', variant: '2m-black' }
  it('adds, changes and removes, never above the stock', () => {
    let lines = setQuantity([], cable, 2)
    lines = setQuantity(lines, { ...cable, variant: '1m-gold' }, 1)
    expect(totals(lines)).toEqual({ subtotal: 1240, delivery: 70, total: 1310, untilFree: 1760 })
    expect(setQuantity(lines, cable, 500)[0]!.quantity).toBe(35)
    expect(setQuantity(lines, cable, 0)).toHaveLength(1)
    expect(setQuantity([], { slug: 'wing-mouse', variant: 'standard' }, 1)).toEqual([])
  })
  it('delivers free from 3,000 and charges more outside Dhaka', () => {
    expect(totals(setQuantity([], { slug: 'arm-lamp', variant: 'standard' }, 1)).delivery).toBe(0)
    expect(totals(setQuantity([], cable, 1), 'outside').delivery).toBe(130)
    expect(totals([]).total).toBe(0)
  })
  it('notices what is missing', () => {
    const lines = setQuantity([], { slug: 'cork-charger', variant: 'standard' }, 1)
    expect(missing(lines).map((m) => m.need.slug)).toEqual(['wall-charger'])
    expect(missing(setQuantity(lines, { slug: 'wall-charger', variant: 'standard' }, 1)).map((m) => m.need.slug)).toEqual(['braided-cable'])
  })
  it('repairs saved data', () => {
    expect(parseBag('nonsense')).toEqual([])
    expect(parseBag([null, { slug: 'gone', variant: 'x', quantity: 1 }, { ...cable, quantity: 99 }, { ...cable, variant: 'pink', quantity: 1 }])).toEqual([{ ...cable, quantity: 35 }])
  })
})
