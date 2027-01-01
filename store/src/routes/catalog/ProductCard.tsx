import { useId, useState } from 'react'
import type { Product, Stock } from '../../api/catalog'
import { fullName, maxGrams, variantName } from '../../lib/catalog'
import { formatPrice, formatWeight } from '../../lib/format'
import { WeightStepper } from './WeightStepper'

type Props = {
  product: Product
  gramsOf: (variantId: number) => number
  onChange: (variantId: number, grams: number) => void
}

function stockLabel(stock: Stock) {
  if (stock.status === 'out') return 'Épuisé'
  return stock.status === 'low' ? `Il reste ${formatWeight(stock.remainingGrams)}` : 'Disponible'
}

export function ProductCard({ product, gramsOf, onChange }: Props) {
  const { variants } = product
  const [selectedId, setSelectedId] = useState<number>()
  const selectId = useId()
  // Au départ, proposer une variante que l'on peut acheter.
  const variant =
    variants.find(({ id }) => id === selectedId) ??
    variants.find(({ stock }) => stock.status !== 'out') ??
    variants[0]

  return (
    <li className="product">
      <h3>{product.name}</h3>
      <p className="description">{product.description}</p>
      {variants.length > 1 ? (
        <div className="variant">
          <label htmlFor={selectId}>Choix</label>
          <select
            id={selectId}
            aria-label={`Choix : ${product.name}`}
            value={variant.id}
            onChange={(event) => setSelectedId(Number(event.target.value))}
          >
            {variants.map(({ id, name, stock }) => (
              <option key={id} value={id}>
                {stock.status === 'out' ? `${name} (épuisé)` : name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        variantName(variant) && <p className="variant">{variantName(variant)}</p>
      )}
      <p className="price">
        {formatPrice(variant.pricePerKgCents)} <span>le kilo</span>
      </p>
      <p className={`stock stock-${variant.stock.status}`}>{stockLabel(variant.stock)}</p>
      {variant.stock.status !== 'out' && (
        <WeightStepper
          key={variant.id}
          name={fullName(product, variant)}
          grams={gramsOf(variant.id)}
          maxGrams={maxGrams(variant.stock)}
          onChange={(grams) => onChange(variant.id, grams)}
        />
      )}
    </li>
  )
}
