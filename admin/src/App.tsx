import { useState } from 'react'
import { Orders } from './components/Orders'
import { Products } from './components/Products'
import { initialOrders } from './data/orders'
import { initialProducts, LOW_STOCK_KG } from './data/products'
import { formatPrice } from './lib/format'

export default function App() {
  const [orders, setOrders] = useState(initialOrders)
  const [products, setProducts] = useState(initialProducts)

  const toPrepare = orders.filter((order) => order.status === 'À préparer').length
  const ordersTotal = orders.reduce((sum, order) => sum + order.totalCents, 0)
  const toRestock = products.filter((product) => product.stockKg < LOW_STOCK_KG).length
  const stockValue = products.reduce(
    (sum, product) => sum + product.stockKg * product.pricePerKgCents,
    0,
  )

  return (
    <>
      <header className="site-header">
        <h1>Butcher Shop · Gestion</h1>
        <p>Démonstration : données fictives, remises à zéro au rechargement.</p>
      </header>

      <main>
        <dl className="summary">
          <div>
            <dt>Commandes à préparer</dt>
            <dd>{toPrepare}</dd>
          </div>
          <div>
            <dt>Total des commandes</dt>
            <dd>{formatPrice(ordersTotal)}</dd>
          </div>
          <div>
            <dt>Produits à réapprovisionner</dt>
            <dd>{toRestock}</dd>
          </div>
          <div>
            <dt>Valeur du stock</dt>
            <dd>{formatPrice(stockValue)}</dd>
          </div>
        </dl>

        <Orders
          orders={orders}
          onStatusChange={(orderId, status) =>
            setOrders((current) =>
              current.map((order) => (order.id === orderId ? { ...order, status } : order)),
            )
          }
        />

        <Products
          products={products}
          onChange={(productId, changes) =>
            setProducts((current) =>
              current.map((product) =>
                product.id === productId ? { ...product, ...changes } : product,
              ),
            )
          }
        />
      </main>
    </>
  )
}
