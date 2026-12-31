import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Honour a PORT supplied by the environment so the dev server can be assigned
// a free port; falls back to Vite's default when nothing is set.
const port = Number(process.env.PORT) || undefined

export default defineConfig({
  plugins: [react()],
  server: { port, strictPort: Boolean(port) },
})
