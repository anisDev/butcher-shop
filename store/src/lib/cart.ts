import type { Catalog } from '../api/catalog'
import { fullName, maxGrams } from './catalog'
import { priceForWeight } from './format'

/** Le poids se choisit par pas de 250 g, avec un minimum de 250 g (CMD-2). */
export const WEIGHT_STEP_GRAMS = 250

const STORAGE_KEY = 'butcher-shop:cart'

/** Ce que le panier garde. Jamais le prix : il vient toujours du catalogue actuel. */
export type CartItem = { variantId: number; grams: number }

/** Une ligne affichée. Avec un problème, elle ne compte pas dans le total et bloque la commande. */
export type CartLine = CartItem & { name: string } & (
    | { problem: null; priceCents: number }
    | { problem: 'removed' | 'out' }
    | { problem: 'tooHeavy'; maxGrams: number }
  )

/** Complète le panier avec le catalogue actuel : noms, prix et stock. */
export function toCartLines(items: CartItem[], catalog: Catalog): CartLine[] {
  const variants = new Map(
    catalog.categories
      .flatMap((category) => category.products)
      .flatMap((product) => product.variants.map((variant) => [variant.id, { product, variant }])),
  )

  return items.map((item) => {
    const found = variants.get(item.variantId)
    if (!found) return { ...item, name: 'Viande retirée du catalogue', problem: 'removed' }

    const { product, variant } = found
    const name = fullName(product, variant)
    const max = maxGrams(variant.stock)
    if (max === 0) return { ...item, name, problem: 'out' }
    if (item.grams > max) return { ...item, name, problem: 'tooHeavy', maxGrams: max }
    return { ...item, name, problem: null, priceCents: priceForWeight(variant.pricePerKgCents, item.grams) }
  })
}

/** Change le poids d'une variante. Zéro la retire du panier. */
export function setItemWeight(items: CartItem[], variantId: number, grams: number): CartItem[] {
  if (grams <= 0) return items.filter((item) => item.variantId !== variantId)
  if (items.some((item) => item.variantId === variantId)) {
    return items.map((item) => (item.variantId === variantId ? { variantId, grams } : item))
  }
  return [...items, { variantId, grams }]
}

const isCartItem = (value: unknown): value is CartItem => {
  const { variantId, grams } = (value ?? {}) as Partial<CartItem>
  return (
    Number.isSafeInteger(variantId) &&
    Number.isSafeInteger(grams) &&
    grams! > 0 &&
    grams! % WEIGHT_STEP_GRAMS === 0
  )
}

/** Lit un panier enregistré. Le visiteur peut modifier ce texte : tout ce qui est invalide est ignoré. */
export function parseCart(text: string | null): CartItem[] {
  try {
    const value: unknown = JSON.parse(text ?? '[]')
    if (!Array.isArray(value)) return []
    return value
      .filter(isCartItem)
      .reduce<CartItem[]>((items, { variantId, grams }) => setItemWeight(items, variantId, grams), [])
  } catch {
    return []
  }
}

// Le navigateur peut interdire l'enregistrement : le panier marche alors jusqu'au rechargement.
export function loadCart(): CartItem[] {
  try {
    return parseCart(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

export function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Rien à faire, voir ci-dessus.
  }
}

/** Prévient quand le panier a pu changer dans un autre onglet. */
export function onCartChangedElsewhere(listener: (items: CartItem[]) => void) {
  const handleStorage = (event: StorageEvent) => {
    // `key` est vide quand tout le stockage est effacé.
    if (event.key === STORAGE_KEY || event.key === null) listener(loadCart())
  }
  // Une page rétablie par le bouton retour n'a pas reçu les changements faits entre-temps.
  const handlePageShow = (event: PageTransitionEvent) => {
    if (event.persisted) listener(loadCart())
  }
  window.addEventListener('storage', handleStorage)
  window.addEventListener('pageshow', handlePageShow)
  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener('pageshow', handlePageShow)
  }
}
