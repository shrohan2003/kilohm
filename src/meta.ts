import { findProduct } from './data/products'

const pages: Record<string, [title: string, description: string]> = {
  '/': ['Kilohm | Electronics, measured', 'A concept electronics store. See every product on one chart by price and weight, then compare them at the same scale.'],
  '/shop': ['All parts | Kilohm', 'Headphones, speakers, chargers, watches and parts. Sort by weight, battery life or price and filter by what you need.'],
  '/compare': ['Compare | Kilohm', 'Up to four products next to each other, drawn at the same scale, with every number side by side.'],
  '/about': ['How part numbers work | Kilohm', 'Every product has a number written in resistor colours. Here is how to read it.'],
  '/contact': ['Delivery and contact | Kilohm', 'Delivery prices, warranty and a message form for the demo store.'],
  '/wishlist': ['Saved | Kilohm', 'The products you saved for later.'],
  '/bag': ['Your bag | Kilohm', 'What is in your bag and what it costs.'],
  '/checkout': ['Checkout | Kilohm', 'A demo checkout. Nothing is sent or stored.'],
}

export function pageMeta(path: string) {
  const image = '/look/share.jpg'
  const product = findProduct(path.match(/^\/products\/([^/]+)$/)?.[1])
  if (product) return { title: `${product.name} | Kilohm`, description: product.summary, image }
  const [title, description] = pages[path] ?? ['Page not found | Kilohm', 'This page does not exist.']
  return { title, description, image }
}

/** Keeps the tab title right when moving between pages without a reload. */
export function applyMeta(path: string) {
  const { title, description } = pageMeta(path)
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
}
