import type { Product } from '../data/products'
import { formatPrice } from '../lib/format'
import { WeightStepper } from './WeightStepper'

type Props = {
  product: Product
  grams: number
  onChange: (grams: number) => void
}

export function ProductCard({ product, grams, onChange }: Props) {
  return (
    <li className="product">
      <h3>{product.name}</h3>
      <p className="description">{product.description}</p>
      <p className="price">
        {formatPrice(product.pricePerKgCents)} <span>le kilo</span>
      </p>
      {grams > 0 ? (
        <WeightStepper productName={product.name} grams={grams} onChange={onChange} />
      ) : (
        <button
          type="button"
          className="add"
          aria-label={`Ajouter 500 g : ${product.name}`}
          onClick={() => onChange(500)}
        >
          Ajouter 500 g
        </button>
      )}
    </li>
  )
}
