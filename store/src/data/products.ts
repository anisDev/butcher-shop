export const categories = ['Bœuf', 'Veau', 'Agneau', 'Volaille'] as const

export type Category = (typeof categories)[number]

export type Product = {
  id: string
  name: string
  category: Category
  description: string
  pricePerKgCents: number
}

// Données d'exemple, à remplacer par les endpoints de `server`.
export const products: Product[] = [
  { id: 'entrecote', name: 'Entrecôte', category: 'Bœuf', description: 'À griller ou à poêler', pricePerKgCents: 3290 },
  { id: 'steak-hache', name: 'Steak haché', category: 'Bœuf', description: 'Haché à la commande', pricePerKgCents: 1590 },
  { id: 'paleron', name: 'Paleron', category: 'Bœuf', description: 'Pour les plats mijotés', pricePerKgCents: 1490 },
  { id: 'escalope-veau', name: 'Escalope de veau', category: 'Veau', description: 'Tranches fines, cuisson rapide', pricePerKgCents: 2790 },
  { id: 'osso-buco', name: 'Osso buco', category: 'Veau', description: 'Jarret avec os à moelle', pricePerKgCents: 1890 },
  { id: 'gigot', name: "Gigot d'agneau", category: 'Agneau', description: 'À rôtir au four', pricePerKgCents: 2390 },
  { id: 'cotelettes', name: "Côtelettes d'agneau", category: 'Agneau', description: 'À griller', pricePerKgCents: 2690 },
  { id: 'filet-poulet', name: 'Filet de poulet', category: 'Volaille', description: 'Sans peau', pricePerKgCents: 1390 },
  { id: 'cuisse-poulet', name: 'Cuisse de poulet', category: 'Volaille', description: 'À rôtir ou à mijoter', pricePerKgCents: 790 },
]
