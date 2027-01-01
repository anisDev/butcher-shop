import { describe, expect, test } from 'vitest'
import type { CatalogRepository } from '../repositories/catalog.ts'
import { createCatalogService, getAvailability } from './catalog.ts'

type Category = Awaited<ReturnType<CatalogRepository['findCategories']>>[number]
type Product = Category['products'][number]
type Variant = Product['variants'][number]

let nextId = 1

const variant = (values: Partial<Variant> = {}): Variant => ({
  id: nextId++,
  name: 'Standard',
  pricePerKgCents: 1590,
  stockGrams: 10_000,
  lowStockGrams: 5_000,
  isActive: true,
  ...values,
})
const product = (values: Partial<Product> = {}): Product => ({
  id: nextId++,
  name: 'Entrecôte',
  description: 'À griller',
  isActive: true,
  variants: [variant()],
  ...values,
})
const category = (values: Partial<Category> = {}): Category => ({
  id: nextId++,
  name: 'Bœuf',
  position: 0,
  products: [product()],
  ...values,
})

async function visible(...categories: Category[]) {
  const service = createCatalogService({ findCategories: async () => categories })
  return (await service.getVisibleCatalog()).categories
}

const names = (items: { name: string }[]) => items.map((item) => item.name)

describe('disponibilité, avec un seuil de 5 kg', () => {
  test.each([
    { stock: 6_000, expected: { status: 'available' } },
    { stock: 5_000, expected: { status: 'available' } },
    { stock: 4_999, expected: { status: 'low', remainingGrams: 4_750 } },
    { stock: 4_100, expected: { status: 'low', remainingGrams: 4_000 } },
    { stock: 250, expected: { status: 'low', remainingGrams: 250 } },
    { stock: 249, expected: { status: 'out' } },
    { stock: 0, expected: { status: 'out' } },
  ])('CAT-10, STK-7, STK-8 : $stock g donne $expected.status', ({ stock, expected }) => {
    expect(getAvailability(stock, 5_000)).toEqual(expected)
  })
})

describe('ce que le client voit', () => {
  test('CAT-5 : chaque variante a son prix et son stock', async () => {
    const [beef] = await visible(
      category({
        products: [
          product({
            variants: [
              variant({ name: 'Avec os', pricePerKgCents: 2990 }),
              variant({ name: 'Sans os', pricePerKgCents: 3290, stockGrams: 1_000 }),
            ],
          }),
        ],
      }),
    )
    expect(beef?.products[0]?.variants).toEqual([
      { id: expect.any(Number), name: 'Avec os', pricePerKgCents: 2990, stock: { status: 'available' } },
      {
        id: expect.any(Number),
        name: 'Sans os',
        pricePerKgCents: 3290,
        stock: { status: 'low', remainingGrams: 1_000 },
      },
    ])
  })

  test('CAT-8 : un article ou une variante désactivé est caché', async () => {
    const [beef] = await visible(
      category({
        products: [
          product({ name: 'Paleron', isActive: false }),
          product({ variants: [variant({ name: 'Avec os' }), variant({ name: 'Sans os', isActive: false })] }),
        ],
      }),
    )
    expect(names(beef!.products)).toEqual(['Entrecôte'])
    expect(names(beef!.products[0]!.variants)).toEqual(['Avec os'])
  })

  test('CAT-4 : un article sans variante active est caché', async () => {
    const [beef] = await visible(
      category({
        products: [
          product(),
          product({ name: 'Paleron', variants: [] }),
          product({ name: 'Bavette', variants: [variant({ isActive: false })] }),
        ],
      }),
    )
    expect(names(beef!.products)).toEqual(['Entrecôte'])
  })

  test('CAT-12 : une catégorie sans article visible est cachée', async () => {
    const categories = await visible(
      category(),
      category({ name: 'Veau', products: [] }),
      category({ name: 'Agneau', products: [product({ isActive: false })] }),
      category({ name: 'Volaille', products: [product({ variants: [] })] }),
    )
    expect(names(categories)).toEqual(['Bœuf'])
  })

  test('CAT-9 : une variante épuisée reste visible', async () => {
    const [beef] = await visible(
      category({ products: [product({ variants: [variant({ stockGrams: 200 })] })] }),
    )
    expect(beef?.products[0]?.variants[0]?.stock).toEqual({ status: 'out' })
  })
})

describe('CAT-11 : ordre', () => {
  test("les catégories suivent l'ordre choisi, puis leur nom en cas d'égalité", async () => {
    const categories = await visible(
      category({ name: 'Volaille', position: 2 }),
      category({ name: 'Agneau', position: 2 }),
      category({ name: 'Veau', position: 1 }),
    )
    expect(names(categories)).toEqual(['Veau', 'Agneau', 'Volaille'])
  })

  test("les articles et les variantes suivent l'ordre alphabétique français", async () => {
    const [beef] = await visible(
      category({
        products: [
          product({ name: 'Filet' }),
          product({ name: 'Épaule' }),
          product({ name: 'Bavette', variants: [variant({ name: 'Sans os' }), variant({ name: 'Avec os' })] }),
        ],
      }),
    )
    expect(names(beef!.products)).toEqual(['Bavette', 'Épaule', 'Filet'])
    expect(names(beef!.products[0]!.variants)).toEqual(['Avec os', 'Sans os'])
  })
})
