import type { Product, Stock, Variant } from '../api/catalog'

/** Nom d'une variante unique, inutile à afficher (CAT-4). */
const SINGLE_VARIANT_NAME = 'Standard'

/** Nom à afficher pour distinguer la variante, ou rien si elle est seule de son genre. */
export const variantName = (variant: Variant) =>
  variant.name === SINGLE_VARIANT_NAME ? '' : variant.name

export const fullName = (product: Product, variant: Variant) =>
  variantName(variant) ? `${product.name} (${variantName(variant)})` : product.name

/** Poids maximum que l'on peut choisir. Sans limite quand server ne donne pas le stock exact. */
export function maxGrams(stock: Stock): number {
  if (stock.status === 'out') return 0
  return stock.status === 'low' ? stock.remainingGrams : Infinity
}
