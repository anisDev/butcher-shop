import { Client } from 'pg'
import { afterAll, beforeAll, expect, inject, test } from 'vitest'
import { createDb } from '../src/db/client.ts'
import { clearDatabase } from '../test/database.ts'
import { seed } from './seed.ts'

const url = inject('databaseUrl')
const db = createDb(url)
const client = new Client({ connectionString: url })

beforeAll(async () => {
  await client.connect()
  await clearDatabase(client)
  await seed(db)
})

afterAll(async () => {
  await client.end()
  await db.close()
})

test('ajoute les 9 produits, chacun avec une variante « Standard »', async () => {
  const { rows } = await client.query(
    `SELECT count(DISTINCT p.id)::int AS products, count(v.id)::int AS variants, array_agg(DISTINCT v.name) AS names
     FROM products p LEFT JOIN variants v ON v.product_id = p.id`,
  )
  expect(rows).toEqual([{ products: 9, variants: 9, names: ['Standard'] }])
})

test("CAT-11 : garde l'ordre actuel des catégories", async () => {
  const { rows } = await client.query('SELECT name FROM categories ORDER BY position')
  expect(rows.map((row) => row.name)).toEqual(['Bœuf', 'Veau', 'Agneau', 'Volaille'])
})

test('STK-3 : chaque stock est égal à la somme de ses mouvements', async () => {
  const { rows } = await client.query(
    `SELECT v.id FROM variants v LEFT JOIN stock_movements m ON m.variant_id = v.id
     GROUP BY v.id HAVING v.stock_grams <> coalesce(sum(m.quantity_grams), 0)`,
  )
  expect(rows).toEqual([])
})

test("remplit un catalogue vidé, même si l'administrateur d'exemple existe encore", async () => {
  await client.query('TRUNCATE categories CASCADE')
  expect(await seed(db)).toBe(true)
  expect(await db.orm.public.Product.all()).toHaveLength(9)
  expect(await db.orm.public.User.all()).toHaveLength(1)
})

test('ne change rien si la base contient déjà un catalogue', async () => {
  expect(await seed(db)).toBe(false)
  expect(await db.orm.public.Product.all()).toHaveLength(9)
})
