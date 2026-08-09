import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // honor an externally-assigned port (preview tooling); default stays 5173
    port: Number(process.env.PORT) || 5173,
  },
})
