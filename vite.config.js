import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  const isShopify = mode === 'shopify'

  return {
    base: isShopify ? '' : '/rockiistudios/',
    plugins: [react()],
    build: isShopify
      ? {
          lib: {
            entry: path.resolve(__dirname, 'src/shopify-entry.js'),
            name: 'RockiiBuilder',
            formats: ['iife'],
            fileName: () => 'rockii-builder.iife.js',
          },
          rollupOptions: {
            output: {
              extend: true,
            },
          },
        }
      : undefined,
  }
})
