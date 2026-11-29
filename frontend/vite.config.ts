import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Alias @/ -> src/ (el mismo alias está en tsconfig.app.json, en "paths")
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // React + TanStack + Router en un solo bundle superan los 500 kB por defecto
    chunkSizeWarningLimit: 800,
  },
})
