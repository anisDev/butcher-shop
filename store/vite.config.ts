import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Les valeurs viennent de Docker Compose, ou du fichier .env à la racine du projet.
  const env = loadEnv(mode, '..', ['SERVER_URL', 'PROXY_SECRET'])

  return {
    plugins: [react()],
    server: {
      port: 5173,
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
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'app',
            environment: 'jsdom',
            include: ['src/**/*.test.{ts,tsx}'],
            setupFiles: 'src/test/setup.ts',
          },
        },
        { extends: true, test: { name: 'worker', include: ['worker/**/*.test.ts'] } },
      ],
    },
  }
})
