import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Set when the site is published in a subfolder, as on GitHub Pages.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  // Docker does not forward Windows file events, so poll for changes.
  server: { port: 5173, strictPort: true, watch: { usePolling: true, interval: 400 } },
})
