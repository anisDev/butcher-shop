import { Client, type QueryResultRow } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, inject, test } from 'vitest'
import { clearDatabase } from '../test/database.ts'

// Ces tests écrivent en SQL, sans passer par Prisma : la base doit refuser
// une donnée incorrecte même si le code de server se trompe.

const client = new Client({ connectionString: inject('databaseUrl') })

const notNull = '23502'
const foreignKey = '23503'
const unique = '23505'
const check = '23514'
const restrict = '23001'

async function insert(table: string, values: Record<string, unknown>): Promise<number> {
  const columns = Object.keys(values)
  const { rows } = await client.query<QueryResultRow & { id: number }>(
    `INSERT INTO ${table} (${columns.join(', ')})
     VALUES (${columns.map((_, index) => `$${index + 1}`).join(', ')})
     RETURNING id`,
    Object.values(values),
  )
  return rows[0]!.id
}

let userId: number
let productId: number
let variantId: number
let orderId: number

const variant = () => ({ product_id: productId, name: 'Sans os', price_per_kg_cents: 3290 })
const user = () => ({ email: 'autre@exemple.invalid', password_hash: '!', full_name: 'Autre' })
const item = () => ({
  order_id: orderId,
  variant_id: variantId,
  product_name: 'Entrecôte',
  variant_name: 'Avec os',
  price_per_kg_cents: 2990,
  weight_grams: 500,
  line_total_cents: 1495,
})
const movement = () => ({
  variant_id: variantId,
  user_id: userId,
  reason: 'restock',
  quantity_grams: 1000,
})

beforeAll(() => client.connect())
afterAll(() => client.end())

beforeEach(async () => {
  await clearDatabase(client)
  const categoryId = await insert('categories', { name: 'Bœuf', position: 0 })
  productId = await insert('products', { category_id: categoryId, name: 'Entrecôte', description: '' })
  variantId = await insert('variants', { ...variant(), name: 'Avec os' })
  userId = await insert('users', { ...user(), email: 'client@exemple.invalid' })
  orderId = await insert('orders', { user_id: userId })
})

describe('catalogue', () => {
  test.each([0, -1])('CAT-6 : refuse un prix de %i centime', async (price) => {
    await expect(insert('variants', { ...variant(), price_per_kg_cents: price })).rejects.toMatchObject({
      code: check,
      constraint: expect.stringContaining('variants_price_positive'),
    })
  })

  test('CAT-2 : refuse deux variantes du même nom pour un article', async () => {
    await expect(insert('variants', { ...variant(), name: 'Avec os' })).rejects.toMatchObject({ code: unique })
  })

  test('CAT-7 : refuse de supprimer une variante déjà commandée', async () => {
    await insert('order_items', item())
    await expect(client.query('DELETE FROM variants WHERE id = $1', [variantId])).rejects.toMatchObject({
      code: restrict,
      table: 'order_items',
    })
  })

  test('CAT-11 : refuse une catégorie sans position', async () => {
    await expect(insert('categories', { name: 'Veau' })).rejects.toMatchObject({ code: notNull })
  })
})

describe('utilisateurs', () => {
  test('USR-8 : refuse une adresse déjà utilisée', async () => {
    await expect(insert('users', { ...user(), email: 'client@exemple.invalid' })).rejects.toMatchObject({
      code: unique,
    })
  })

  test('USR-8 : refuse une adresse avec des majuscules', async () => {
    await expect(insert('users', { ...user(), email: 'Client@exemple.invalid' })).rejects.toMatchObject({
      code: check,
      constraint: expect.stringContaining('users_email_lowercase'),
    })
  })

  test('USR-3 : refuse un rôle inconnu et donne le rôle client par défaut', async () => {
    await expect(insert('users', { ...user(), role: 'boss' })).rejects.toMatchObject({ code: check })
    const { rows } = await client.query('SELECT role FROM users WHERE id = $1', [userId])
    expect(rows).toEqual([{ role: 'client' }])
  })
})

describe('commandes', () => {
  test.each([0, -250])('CMD-2 : refuse un poids de %i g', async (weight) => {
    await expect(insert('order_items', { ...item(), weight_grams: weight })).rejects.toMatchObject({
      code: check,
      constraint: expect.stringContaining('order_items_weight_positive'),
    })
  })

  test('CMD-6 : refuse deux fois la même variante dans une commande', async () => {
    await insert('order_items', item())
    await expect(insert('order_items', item())).rejects.toMatchObject({ code: unique })
  })

  test('CMD-10 : refuse une étape inconnue et commence à « À préparer »', async () => {
    await expect(insert('orders', { user_id: userId, status: 'lost' })).rejects.toMatchObject({ code: check })
    const { rows } = await client.query('SELECT status FROM orders WHERE id = $1', [orderId])
    expect(rows).toEqual([{ status: 'to_prepare' }])
  })

  test('STA-3 : une date de retrait existe uniquement si la commande est retirée', async () => {
    const mismatch = { code: check, constraint: expect.stringContaining('orders_picked_up_at') }
    await expect(insert('orders', { user_id: userId, status: 'picked_up' })).rejects.toMatchObject(mismatch)
    await expect(
      insert('orders', { user_id: userId, status: 'ready', picked_up_at: new Date() }),
    ).rejects.toMatchObject(mismatch)
    await expect(
      insert('orders', { user_id: userId, status: 'picked_up', picked_up_at: new Date() }),
    ).resolves.toBeGreaterThan(0)
  })
})

describe('stock', () => {
  test('STK-4 : refuse un stock négatif', async () => {
    await expect(
      client.query('UPDATE variants SET stock_grams = -1 WHERE id = $1', [variantId]),
    ).rejects.toMatchObject({ code: check, constraint: expect.stringContaining('variants_stock_not_negative') })
  })

  test('STK-3 : refuse une raison inconnue', async () => {
    await expect(insert('stock_movements', { ...movement(), reason: 'gift' })).rejects.toMatchObject({
      code: check,
      constraint: expect.stringContaining('stock_movements_reason'),
    })
  })

  test('STK-3 : refuse un mouvement de zéro gramme', async () => {
    await expect(insert('stock_movements', { ...movement(), quantity_grams: 0 })).rejects.toMatchObject({
      code: check,
    })
  })

  test('STK-3 : refuse un mouvement sans auteur existant', async () => {
    await expect(insert('stock_movements', { ...movement(), user_id: 999 })).rejects.toMatchObject({
      code: foreignKey,
    })
  })

  test('STK-3 : un mouvement est lié à une commande uniquement pour une commande ou une annulation', async () => {
    const mismatch = { code: check, constraint: expect.stringContaining('stock_movements_order') }
    const sale = { ...movement(), reason: 'order', quantity_grams: -500 }
    await expect(insert('stock_movements', sale)).rejects.toMatchObject(mismatch)
    await expect(insert('stock_movements', { ...movement(), order_id: orderId })).rejects.toMatchObject(mismatch)
    await expect(insert('stock_movements', { ...sale, order_id: orderId })).resolves.toBeGreaterThan(0)
  })
})
