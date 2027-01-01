import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CartContext } from '../hooks/useCart'
import { loadCart, onCartChangedElsewhere, saveCart, setItemWeight } from '../lib/cart'

/** Garde le panier pour toutes les pages, et l'enregistre dans le navigateur. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => saveCart(items), [items])
  useEffect(() => onCartChangedElsewhere(setItems), [])

  const cart = useMemo(
    () => ({
      items,
      setWeight: (variantId: number, grams: number) =>
        setItems((current) => setItemWeight(current, variantId, grams)),
      clear: () => setItems([]),
    }),
    [items],
  )

  return <CartContext value={cart}>{children}</CartContext>
}
