import { Hono } from 'hono'
import type { Db } from './db/client.ts'
import { readKnownMigrations, type Migration } from './db/migrations.ts'
import { createCatalogRepository } from './repositories/catalog.ts'
import { createHealthRepository } from './repositories/health.ts'
import { createSessionRepository } from './repositories/sessions.ts'
import { createUserRepository } from './repositories/users.ts'
import { authRoutes } from './routes/auth.ts'
import { catalogRoutes } from './routes/catalog.ts'
import { handleError, sendError } from './routes/errors.ts'
import { healthRoutes } from './routes/health.ts'
import { limitBody } from './routes/body.ts'
import { requireSameOrigin } from './routes/origin.ts'
import { requireProxySecret } from './routes/proxy-secret.ts'
import { createAccountService } from './services/accounts.ts'
import { createCatalogService } from './services/catalog.ts'
import { createHealthService } from './services/health.ts'

type Options = {
  db: Db
  proxySecret: string
  version: string
  knownMigrations?: Migration[]
}

/** Assemble les couches. L'application n'ouvre pas de port : main.ts s'en charge. */
export function createApp({ db, proxySecret, version, knownMigrations = readKnownMigrations() }: Options) {
  const app = new Hono()
  const accounts = createAccountService({
    users: createUserRepository(db),
    sessions: createSessionRepository(db),
  })

  // Public, car l'hébergeur l'appelle directement. Tout ce qui suit demande le secret.
  app.route('/health', healthRoutes(createHealthService(createHealthRepository(db), knownMigrations), version))

  app.use(requireProxySecret(proxySecret), requireSameOrigin, limitBody)
  app.route('/auth', authRoutes(accounts))
  app.route('/catalog', catalogRoutes(createCatalogService(createCatalogRepository(db))))

  app.notFound((c) => sendError(c, 404, 'not_found', "Cette adresse n'existe pas."))
  app.onError(handleError)

  return app
}
