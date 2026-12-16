import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend only accepts requests from http://localhost:5173, so the dev
  // server must use that port. strictPort makes it fail rather than pick another.
  server: { port: 5173, strictPort: true },
})
