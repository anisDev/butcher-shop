import { Hono } from 'hono'
import type { CatalogService } from '../services/catalog.ts'

export function catalogRoutes(service: CatalogService) {
  return new Hono().get('/', async (c) => c.json(await service.getVisibleCatalog()))
}
