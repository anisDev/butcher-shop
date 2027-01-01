import type { CatalogRepository } from '../repositories/catalog.ts'

/** Le poids se choisit par pas de 250 g, avec un minimum de 250 g (CMD-2). */
const WEIGHT_STEP_GRAMS = 250

export type Availability =
  | { status: 'available' }
  | { status: 'low'; remainingGrams: number }
  | { status: 'out' }

export type Catalog = {
  categories: {
    id: number
    name: string
    products: {
      id: number
      name: string
      description: string
      variants: { id: number; name: string; pricePerKgCents: number; stock: Availability }[]
    }[]
  }[]
}

const french = new Intl.Collator('fr')
const byName = (a: { name: string }, b: { name: string }) => french.compare(a.name, b.name)

/** Ce que le client voit du stock (CAT-10, STK-7, STK-8). Le stock exact ne sort que s'il est bas. */
export function getAvailability(stockGrams: number, lowStockGrams: number): Availability {
  const remainingGrams = Math.floor(stockGrams / WEIGHT_STEP_GRAMS) * WEIGHT_STEP_GRAMS
  if (remainingGrams === 0) return { status: 'out' }
  if (stockGrams < lowStockGrams) return { status: 'low', remainingGrams }
  return { status: 'available' }
}

export function createCatalogService(repository: CatalogRepository) {
  return {
    /** Le catalogue visible par le client, trié (CAT-4, CAT-8, CAT-11, CAT-12). */
    async getVisibleCatalog(): Promise<Catalog> {
      const categories = await repository.findCategories()

      return {
        categories: categories
          .toSorted((a, b) => a.position - b.position || byName(a, b))
          .map(({ id, name, products }) => ({
            id,
            name,
            products: products
              .filter((product) => product.isActive)
              .toSorted(byName)
              .map((product) => ({
                id: product.id,
                name: product.name,
                description: product.description,
                variants: product.variants
                  .filter((variant) => variant.isActive)
                  .toSorted(byName)
                  .map((variant) => ({
                    id: variant.id,
                    name: variant.name,
                    pricePerKgCents: variant.pricePerKgCents,
                    stock: getAvailability(variant.stockGrams, variant.lowStockGrams),
                  })),
              }))
              .filter((product) => product.variants.length > 0),
          }))
          .filter((category) => category.products.length > 0),
      }
    },
  }
}

export type CatalogService = ReturnType<typeof createCatalogService>
