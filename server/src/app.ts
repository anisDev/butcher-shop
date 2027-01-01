import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Db } from './db/client.ts'
import { createCatalogRepository } from './repositories/catalog.ts'
import { createHealthRepository } from './repositories/health.ts'
import { catalogRoutes } from './routes/catalog.ts'
import { sendError } from './routes/errors.ts'
import { healthRoutes } from './routes/health.ts'
import { createCatalogService } from './services/catalog.ts'
import { createHealthService } from './services/health.ts'

type Options = {
  db: Db
  allowedOrigins: string[]
}

/** Assemble les couches. L'application n'ouvre pas de port : main.ts s'en charge. */
export function createApp({ db, allowedOrigins }: Options) {
  const app = new Hono()

  // Seules les pages de store et de admin peuvent lire les réponses (AUT-11).
  app.use(cors({ origin: allowedOrigins }))

  app.route('/health', healthRoutes(createHealthService(createHealthRepository(db))))
  app.route('/catalog', catalogRoutes(createCatalogService(createCatalogRepository(db))))

  app.notFound((c) => sendError(c, 404, 'not_found', "Cette adresse n'existe pas."))
  app.onError((error, c) => {
    console.error(error)
    return sendError(c, 500, 'internal_error', 'Une erreur est survenue. Réessayez plus tard.')
  })

  return app
}
