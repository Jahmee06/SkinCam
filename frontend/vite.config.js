import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// While developing, the page runs on :5173 and passes /api calls on to Flask.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': process.env.API_URL || 'http://127.0.0.1:5000' },
    watch: { usePolling: process.env.WATCH_POLLING === 'true' },
  },
})
