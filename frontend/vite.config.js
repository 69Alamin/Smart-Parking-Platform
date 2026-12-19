import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const monorepoRoot = fileURLToPath(new URL('../', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom', 'lucide-react', 'sonner'],
  },
  server: {
    fs: {
      allow: [monorepoRoot],
    },
  },
})
