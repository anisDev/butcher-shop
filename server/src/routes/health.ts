import { Hono } from 'hono'
import type { HealthService } from '../services/health.ts'
import { sendError } from './errors.ts'

const messages = {
  database_unavailable: 'La base de données ne répond pas.',
  migration_missing: "La base de données n'est pas à jour.",
}

export function healthRoutes(service: HealthService, version: string) {
  return new Hono().get('/', async (c) => {
    const health = await service.check()
    if (health === 'ok') return c.json({ status: 'ok', version })
    return sendError(c, 503, health, messages[health])
  })
}
