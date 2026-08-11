import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['otto.caadiq.co.kr', 'otto-frontend'],
    proxy: {
      '/api': {
        target: 'http://otto-backend:3000',
        changeOrigin: true,
      },
    },
  },
})
