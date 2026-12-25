import { render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.vue'
import { bag, saved } from '../lib/bag'
import { compared } from '../lib/compare'
import { routes } from '../routes'

async function open(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  render(App, { global: { plugins: [router] } })
  await nextTick()
  return userEvent.setup()
}

beforeEach(() => {
  bag.value = []
  saved.value = []
  compared.value = []
})

describe('store', () => {
  it('changes the price and picture with the variant, then adds it to the bag', async () => {
    const user = await open('/products/quartz-watch')
    await user.click(screen.getByRole('radio', { name: /Bamboo, tan leather/ }))
    expect(screen.getAllByText('৳2,850').length).toBeGreaterThan(1)
    expect(screen.getAllByRole('img', { name: 'Quartz watch' })[0]).toHaveAttribute('src', '/p/watch-wood-560.avif')
    await user.click(screen.getByRole('button', { name: 'One more' }))
    await user.click(screen.getByRole('button', { name: 'Add to bag' }))
    expect(bag.value).toEqual([{ slug: 'quartz-watch', variant: 'wood', quantity: 2 }])
    expect(screen.getByRole('link', { name: 'Bag, 2 items, ৳5,700' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('kilohm.bag')!)).toEqual(bag.value)
  })

  it('filters and sorts the table', async () => {
    const user = await open('/shop')
    await user.selectOptions(screen.getByLabelText('Category'), 'wearables')
    expect(screen.getByText('3 of 24')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Battery life' }))
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Quartz watch')
    await user.type(screen.getByLabelText('Search in the list'), 'zebra')
    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)
    expect(screen.getByText('24 of 24')).toBeInTheDocument()
  })

  it('compares two products', async () => {
    const user = await open('/shop')
    await user.click(screen.getByRole('checkbox', { name: 'Compare Studio microphone' }))
    await user.click(screen.getByRole('checkbox', { name: 'Compare Desk microphone' }))
    await user.click(screen.getByRole('link', { name: 'Compare 2' }))
    const table = within(await screen.findByRole('table'))
    expect(table.getByRole('rowheader', { name: 'Warranty' })).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Only what is different' }))
    expect(table.queryByRole('rowheader', { name: 'Warranty' })).toBeNull()
  })

  it('offers what is missing from the bag', async () => {
    bag.value = [{ slug: 'wall-charger', variant: 'standard', quantity: 1 }]
    localStorage.setItem('kilohm.bag', JSON.stringify(bag.value))
    const user = await open('/bag')
    await user.click(screen.getByRole('button', { name: /Add one/ }))
    expect(bag.value.map((l) => l.slug)).toEqual(['wall-charger', 'braided-cable'])
  })

  it('shows the template message instead of placing an order', async () => {
    localStorage.setItem('kilohm.bag', JSON.stringify([{ slug: 'usb-stick', variant: '64gb', quantity: 1 }]))
    const request = vi.spyOn(globalThis, 'fetch')
    const user = await open('/checkout')
    await user.click(screen.getByRole('button', { name: 'Confirm order' }))
    expect(screen.getByLabelText('Full name')).toHaveFocus()
    expect(screen.queryByText(/This is just a template/)).toBeNull()
    await user.type(screen.getByLabelText('Full name'), 'Test Person')
    await user.type(screen.getByLabelText('Mobile number'), '01712345678')
    await user.type(screen.getByLabelText('Address'), 'House 1, Road 2')
    await user.type(screen.getByLabelText('City or district'), 'Khulna')
    await user.click(screen.getByRole('button', { name: 'Confirm order' }))

    expect(screen.getByText('This is just a template. You can have one made for your company.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get a store like this' })).toHaveAttribute('href', 'https://shanjidul-rohan.netlify.app/#contact')
    expect(request).not.toHaveBeenCalled()
    expect(JSON.stringify({ ...localStorage })).not.toContain('Test Person')
    await user.click(screen.getByRole('button', { name: 'Continue browsing' }))
    expect(await screen.findByRole('heading', { name: 'All parts' })).toBeInTheDocument()
  })

  it('starts at night and remembers day mode', async () => {
    document.documentElement.dataset.mode = 'night'
    const user = await open('/')
    await user.click(screen.getByRole('button', { name: 'Switch to day mode' }))
    expect(document.documentElement.dataset.mode).toBe('day')
    expect(localStorage.getItem('kilohm-mode')).toBe('day')
    await user.click(screen.getByRole('button', { name: 'Switch to night mode' }))
    expect(document.documentElement.dataset.mode).toBe('night')
  })
})
