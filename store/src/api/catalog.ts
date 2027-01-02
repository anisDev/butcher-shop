import { get } from './client'

/** Ce que le client voit du stock (CAT-10). */
export type Stock =
  | { status: 'available' }
  | { status: 'low'; remainingGrams: number }
  | { status: 'out' }

export type Variant = { id: number; name: string; pricePerKgCents: number; stock: Stock }

export type Product = { id: number; name: string; description: string; variants: Variant[] }

export type Category = { id: number; name: string; products: Product[] }

export type Catalog = { categories: Category[] }

export const getCatalog = (signal: AbortSignal) => get<Catalog>('/catalog', signal)
