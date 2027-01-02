import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Les valeurs viennent de Docker Compose, ou du fichier .env à la racine du projet.
  const env = loadEnv(mode, '..', ['SERVER_URL', 'PROXY_SECRET'])

  return {
    plugins: [react()],
    server: {
      port: 5174,
      strictPort: true,
      // En développement, remplace le relais de worker/index.ts.
      proxy: {
        '^/api/': {
          target: env.SERVER_URL ?? 'http://localhost:3000',
          rewrite: (path) => path.slice('/api'.length),
          headers: { 'X-Proxy-Secret': env.PROXY_SECRET ?? '' },
          configure: (proxy) => {
            proxy.on('proxyReq', (relayed, request) => {
              relayed.setHeader('X-Site-Origin', `http://${request.headers.host}`)
            })
          },
        },
      },
    },
  }
})
