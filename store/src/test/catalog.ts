import type { Catalog } from '../api/catalog'

/** Un catalogue avec chaque cas : plusieurs variantes, stock bas, épuisé. */
export const catalog: Catalog = {
  categories: [
    {
      id: 1,
      name: 'Bœuf',
      products: [
        {
          id: 1,
          name: 'Entrecôte',
          description: 'À griller ou à poêler',
          variants: [
            { id: 10, name: 'Avec os', pricePerKgCents: 2990, stock: { status: 'out' } },
            { id: 11, name: 'Sans os', pricePerKgCents: 3290, stock: { status: 'available' } },
          ],
        },
        {
          id: 2,
          name: 'Steak haché',
          description: 'Haché à la commande',
          variants: [
            { id: 20, name: 'Standard', pricePerKgCents: 1590, stock: { status: 'low', remainingGrams: 1000 } },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'Volaille',
      products: [
        {
          id: 3,
          name: 'Filet de poulet',
          description: 'Sans peau',
          variants: [{ id: 30, name: 'Standard', pricePerKgCents: 1390, stock: { status: 'out' } }],
        },
      ],
    },
  ],
}
