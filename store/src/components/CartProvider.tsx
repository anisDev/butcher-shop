import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CartContext } from '../hooks/useCart'
import { loadCart, onCartChangedElsewhere, saveCart, setItemWeight, type CartItem } from '../lib/cart'

/** Garde le panier pour toutes les pages, et l'enregistre dans le navigateur. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => onCartChangedElsewhere(setItems), [])

  const cart = useMemo(() => {
    // Enregistrer ici, et non dans un effet : un panier reçu d'un autre onglet ne doit pas être réécrit.
    const change = (next: CartItem[]) => {
      saveCart(next)
      setItems(next)
    }
    return {
      items,
      setWeight: (variantId: number, grams: number) => change(setItemWeight(items, variantId, grams)),
      clear: () => change([]),
    }
  }, [items])

  return <CartContext value={cart}>{children}</CartContext>
}
