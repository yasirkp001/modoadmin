import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: Object.fromEntries(
      ['/api', '/uploads', '/images'].map(path => [path, 'http://127.0.0.1:5001'])
    ),
  },
})
