import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  const port = Number(loadEnv(mode, '.', 'WEB_').WEB_PORT)
  if (command === 'serve' && !port) throw new Error('WEB_PORT não definida. Suba o ambiente com node scripts/subir.mjs')
  return {
    plugins: [react()],
    server: { port, strictPort: true },
  }
})
