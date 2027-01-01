import { useState } from 'react'
import { Cart, type CartLine } from './components/Cart'
import { ProductCard } from './components/ProductCard'
import { categories, products, type Category } from './data/products'

type Filter = Category | 'Tout'

const filters: Filter[] = ['Tout', ...categories]

export default function App() {
  const [filter, setFilter] = useState<Filter>('Tout')
  const [weights, setWeights] = useState<Record<string, number>>({})
  const [confirmed, setConfirmed] = useState(false)

  const visibleProducts = products.filter(
    (product) => filter === 'Tout' || product.category === filter,
  )
  const lines: CartLine[] = products.flatMap((product) => {
    const grams = weights[product.id] ?? 0
    return grams > 0 ? [{ product, grams }] : []
  })

  const setWeight = (productId: string, grams: number) => {
    setConfirmed(false)
    setWeights((current) => ({ ...current, [productId]: Math.max(0, grams) }))
  }

  const confirm = () => {
    setWeights({})
    setConfirmed(true)
  }

  return (
    <>
      <div className="awning" aria-hidden="true" />
      <header className="site-header">
        <span className="brand">Butcher Shop</span>
        <a href="#panier">Panier ({lines.length})</a>
      </header>

      <main>
        <section className="intro">
          <h1>Votre viande, coupée au poids qu'il vous faut.</h1>
          <p>Choisissez vos morceaux, ajustez le poids et préparez votre commande.</p>
        </section>

        <div className="layout">
          <section aria-labelledby="products-title">
            <h2 id="products-title">Nos viandes</h2>
            <div className="filters" role="group" aria-label="Filtrer par type de viande">
              {filters.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <ul className="products">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  grams={weights[product.id] ?? 0}
                  onChange={(grams) => setWeight(product.id, grams)}
                />
              ))}
            </ul>
          </section>

          <Cart
            lines={lines}
            confirmed={confirmed}
            onRemove={(productId) => setWeight(productId, 0)}
            onConfirm={confirm}
          />
        </div>
      </main>

      <footer>Site de démonstration. Les produits et les prix sont fictifs.</footer>
    </>
  )
}
