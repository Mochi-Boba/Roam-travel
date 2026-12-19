import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/')
          if (
            norm.includes('/node_modules/react/') ||
            norm.includes('/node_modules/react-dom/') ||
            norm.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react'
          }
          if (norm.includes('/node_modules/leaflet/')) {
            return 'vendor-leaflet'
          }
          if (norm.includes('/src/data/worldMapPrebaked.ts')) {
            return 'world-map-data'
          }
        },
      },
    },
  },
})
