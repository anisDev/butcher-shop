export const orderStatuses = ['À préparer', 'Prête', 'Retirée'] as const

export type OrderStatus = (typeof orderStatuses)[number]

export type Order = {
  id: string
  customer: string
  items: string
  totalCents: number
  status: OrderStatus
}

// Données d'exemple, à remplacer par les endpoints de `server`.
export const initialOrders: Order[] = [
  { id: 'C-104', customer: 'Client A', items: 'Entrecôte 1 kg, steak haché 500 g', totalCents: 4085, status: 'À préparer' },
  { id: 'C-103', customer: 'Client B', items: "Gigot d'agneau 2 kg", totalCents: 4780, status: 'À préparer' },
  { id: 'C-102', customer: 'Client C', items: 'Filet de poulet 1,5 kg', totalCents: 2085, status: 'Prête' },
  { id: 'C-101', customer: 'Client D', items: 'Osso buco 1 kg', totalCents: 1890, status: 'Retirée' },
]
