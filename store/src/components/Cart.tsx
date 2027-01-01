import type { Product } from '../data/products'
import { formatPrice, formatWeight, priceForWeight } from '../lib/format'

export type CartLine = { product: Product; grams: number }

type Props = {
  lines: CartLine[]
  confirmed: boolean
  onRemove: (productId: string) => void
  onConfirm: () => void
}

export function Cart({ lines, confirmed, onRemove, onConfirm }: Props) {
  const total = lines.reduce(
    (sum, { product, grams }) => sum + priceForWeight(product.pricePerKgCents, grams),
    0,
  )

  return (
    <aside className="cart" id="panier" aria-labelledby="cart-title">
      <h2 id="cart-title">Votre commande</h2>

      {lines.length === 0 ? (
        <p role="status">
          {confirmed
            ? "Commande simulée : ce site est une démonstration, rien n'a été envoyé."
            : 'Ajoutez un morceau pour commencer.'}
        </p>
      ) : (
        <>
          <ul>
            {lines.map(({ product, grams }) => (
              <li key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span>{formatWeight(grams)}</span>
                </div>
                <div>
                  <span>{formatPrice(priceForWeight(product.pricePerKgCents, grams))}</span>
                  <button
                    type="button"
                    aria-label={`Retirer ${product.name} de la commande`}
                    onClick={() => onRemove(product.id)}
                  >
                    Retirer
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="total">
            Total <strong>{formatPrice(total)}</strong>
          </p>
          <button type="button" className="confirm" onClick={onConfirm}>
            Commander
          </button>
        </>
      )}
    </aside>
  )
}
