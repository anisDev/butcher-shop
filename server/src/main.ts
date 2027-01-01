import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
import { getConfig } from './config.ts'
import { createDb } from './db/client.ts'

const { host, port, databaseUrl, proxySecret, version } = getConfig()
const db = createDb(databaseUrl)
const app = createApp({ db, proxySecret, version })

const server = serve({ fetch: app.fetch, hostname: host, port }, () => {
  console.log(`server écoute sur http://${host}:${port}`)
})

// Terminer les requêtes en cours avant de s'arrêter.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void db.close())
  })
}
