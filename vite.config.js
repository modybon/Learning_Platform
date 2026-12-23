import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Docker does not forward Windows file events, so poll for changes.
  server: { port: 5173, strictPort: true, watch: { usePolling: true, interval: 400 } },
})
