import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 3000 },
  server: {
    port: 5173,
    host: true, // permite abrir la app desde el celular en la misma red Wi-Fi
  },
  css: {
    modules: {
      localsConvention: 'camelCase',
    },
  },
})
