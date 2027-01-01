import type { Order, OrderStatus } from '../data/orders'
import { formatPrice } from '../lib/format'

const nextStep: Record<OrderStatus, { status: OrderStatus; label: string } | null> = {
  'À préparer': { status: 'Prête', label: 'Marquer prête' },
  Prête: { status: 'Retirée', label: 'Marquer retirée' },
  Retirée: null,
}

type Props = {
  orders: Order[]
  onStatusChange: (orderId: string, status: OrderStatus) => void
}

export function Orders({ orders, onStatusChange }: Props) {
  return (
    <section aria-labelledby="orders-title">
      <h2 id="orders-title">Commandes</h2>
      <ul className="orders">
        {orders.map((order) => {
          const next = nextStep[order.status]
          return (
            <li key={order.id}>
              <div className="order-main">
                <strong>
                  {order.id} · {order.customer}
                </strong>
                <span>{order.items}</span>
              </div>
              <span className="amount">{formatPrice(order.totalCents)}</span>
              <span className="status" data-status={order.status}>
                {order.status}
              </span>
              {next && (
                <button
                  type="button"
                  aria-label={`${next.label} la commande ${order.id}`}
                  onClick={() => onStatusChange(order.id, next.status)}
                >
                  {next.label}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
