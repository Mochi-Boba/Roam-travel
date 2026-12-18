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
          if (norm.includes('/src/content/trips/')) {
            return 'trips-data'
          }
          if (
            norm.includes('/node_modules/d3-geo/') ||
            norm.includes('/node_modules/topojson-client/') ||
            norm.includes('/node_modules/world-atlas/')
          ) {
            return 'vendor-world'
          }
        },
      },
    },
  },
})
