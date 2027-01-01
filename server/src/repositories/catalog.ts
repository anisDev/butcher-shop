import type { Db } from '../db/client.ts'

export function createCatalogRepository(db: Db) {
  return {
    /** Lit tout le catalogue, y compris ce qui est désactivé. */
    async findCategories() {
      return await db.orm.public.Category.select('id', 'name', 'position')
        .include('products', (product) =>
          product
            .select('id', 'name', 'description', 'isActive')
            .include('variants', (variant) =>
              variant.select('id', 'name', 'pricePerKgCents', 'stockGrams', 'lowStockGrams', 'isActive'),
            ),
        )
        .all()
    },
  }
}

export type CatalogRepository = ReturnType<typeof createCatalogRepository>
