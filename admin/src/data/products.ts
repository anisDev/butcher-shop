export type StockedProduct = {
  id: string
  name: string
  category: string
  pricePerKgCents: number
  stockKg: number
}

export const LOW_STOCK_KG = 5

// Données d'exemple, à remplacer par les endpoints de `server`.
export const initialProducts: StockedProduct[] = [
  { id: 'entrecote', name: 'Entrecôte', category: 'Bœuf', pricePerKgCents: 3290, stockKg: 12 },
  { id: 'steak-hache', name: 'Steak haché', category: 'Bœuf', pricePerKgCents: 1590, stockKg: 4 },
  { id: 'paleron', name: 'Paleron', category: 'Bœuf', pricePerKgCents: 1490, stockKg: 9 },
  { id: 'escalope-veau', name: 'Escalope de veau', category: 'Veau', pricePerKgCents: 2790, stockKg: 7 },
  { id: 'osso-buco', name: 'Osso buco', category: 'Veau', pricePerKgCents: 1890, stockKg: 0 },
  { id: 'gigot', name: "Gigot d'agneau", category: 'Agneau', pricePerKgCents: 2390, stockKg: 8 },
  { id: 'cotelettes', name: "Côtelettes d'agneau", category: 'Agneau', pricePerKgCents: 2690, stockKg: 6 },
  { id: 'filet-poulet', name: 'Filet de poulet', category: 'Volaille', pricePerKgCents: 1390, stockKg: 15 },
  { id: 'cuisse-poulet', name: 'Cuisse de poulet', category: 'Volaille', pricePerKgCents: 790, stockKg: 11 },
]
