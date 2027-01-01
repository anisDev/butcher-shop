import { Hono } from 'hono'
import type { HealthService } from '../services/health.ts'
import { sendError } from './errors.ts'

export function healthRoutes(service: HealthService) {
  return new Hono().get('/', async (c) => {
    if (await service.isDatabaseReachable()) return c.json({ status: 'ok' })
    return sendError(c, 503, 'database_unavailable', 'La base de données ne répond pas.')
  })
}
