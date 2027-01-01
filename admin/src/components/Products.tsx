import { LOW_STOCK_KG, type StockedProduct } from '../data/products'

type Changes = Partial<Pick<StockedProduct, 'pricePerKgCents' | 'stockKg'>>

type Props = {
  products: StockedProduct[]
  onChange: (productId: string, changes: Changes) => void
}

const stockLabel = (stockKg: number) => {
  if (stockKg === 0) return 'Épuisé'
  return stockKg < LOW_STOCK_KG ? 'Stock bas' : 'En stock'
}

export function Products({ products, onChange }: Props) {
  return (
    <section aria-labelledby="products-title">
      <h2 id="products-title">Produits et stock</h2>
      <div className="table-scroll" role="region" aria-labelledby="products-title" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Produit</th>
              <th scope="col">Prix au kilo (€)</th>
              <th scope="col">Stock (kg)</th>
              <th scope="col">État</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <th scope="row">
                  {product.name}
                  <span>{product.category}</span>
                </th>
                <td>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    aria-label={`Prix au kilo en euros : ${product.name}`}
                    defaultValue={(product.pricePerKgCents / 100).toFixed(2)}
                    onChange={(event) => {
                      const euros = event.target.valueAsNumber
                      if (euros >= 0) {
                        onChange(product.id, { pricePerKgCents: Math.round(euros * 100) })
                      }
                    }}
                  />
                </td>
                <td>
                  <div className="stepper">
                    <button
                      type="button"
                      aria-label={`Retirer 1 kg : ${product.name}`}
                      disabled={product.stockKg === 0}
                      onClick={() => onChange(product.id, { stockKg: product.stockKg - 1 })}
                    >
                      −
                    </button>
                    <output aria-label={`Stock : ${product.name}`}>{product.stockKg}</output>
                    <button
                      type="button"
                      aria-label={`Ajouter 1 kg : ${product.name}`}
                      onClick={() => onChange(product.id, { stockKg: product.stockKg + 1 })}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>
                  <span className="status" data-status={stockLabel(product.stockKg)}>
                    {stockLabel(product.stockKg)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
