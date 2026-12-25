import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import { createStore } from './app'
import { products } from './data/products'
import { SITE_URL } from './data/site'
import { pageMeta } from './meta'

export const siteUrl = SITE_URL
export const routes = ['/', '/shop', '/compare', '/about', '/contact', '/wishlist', '/bag', '/checkout', '/404', ...products.map((p) => `/products/${p.slug}`)]

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export async function render(path: string) {
  const { app, router } = createStore(createMemoryHistory(import.meta.env.BASE_URL))
  await router.push(path)
  await router.isReady()
  const { title, description, image } = pageMeta(path)
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    path === '/404' ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${siteUrl}${path === '/' ? '/' : path}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:image" content="${siteUrl}${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ')
  return { html: await renderToString(app), head }
}
