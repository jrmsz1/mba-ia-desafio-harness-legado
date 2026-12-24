import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const pasta = decodeURIComponent(new URL('.', import.meta.url).pathname)

export default defineConfig(({ mode }) => {
  const port = Number(loadEnv(mode, pasta, 'WEB_').WEB_PORT)
  return {
    plugins: [
      react(),
      {
        name: 'porta-desta-copia',
        // Só reclama ao subir o servidor: as ferramentas de gate também importam este arquivo, de outras pastas.
        configureServer() {
          if (!port) throw new Error('WEB_PORT não definida. Suba o ambiente com node scripts/subir.mjs')
        },
      },
    ],
    server: { port, strictPort: true },
  }
})
