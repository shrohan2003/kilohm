import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// The store has its own address. On GitHub Pages it lives in a folder: SITE_BASE=/kilohm/ npm run build
export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  plugins: [vue()],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', globals: true },
})
