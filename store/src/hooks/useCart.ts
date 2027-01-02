import { createContext, useContext } from 'react'
import type { CartItem } from '../lib/cart'

export type CartContextValue = {
  items: CartItem[]
  /** Zéro retire la variante du panier. */
  setWeight: (variantId: number, grams: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart doit être utilisé dans CartProvider')
  return cart
}
