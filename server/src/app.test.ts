import { once } from 'node:events'
import { createServer, type AddressInfo } from 'node:net'
import { Client } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, inject, test, vi } from 'vitest'
import { seed } from '../prisma/seed.ts'
import { clearDatabase } from '../test/database.ts'
import { createApp } from './app.ts'
import { createDb, type Db } from './db/client.ts'
import { readKnownMigrations, type Migration } from './db/migrations.ts'
import type { Catalog } from './services/catalog.ts'

const proxySecret = 'secret-de-test-assez-long-pour-etre-accepte'
const options = { proxySecret, version: 'abc123' }
const fromProxy = { headers: { 'X-Proxy-Secret': proxySecret } }

const url = inject('databaseUrl')
const client = new Client({ connectionString: url })
const db = createDb(url)
const app = createApp({ db, ...options })

// Aucun PostgreSQL n'écoute sur ce port.
const offlineDb = createDb('postgresql://secret-user:secret-password@127.0.0.1:1/none')
const offlineApp = createApp({ db: offlineDb, ...options })

beforeAll(() => client.connect())
afterAll(async () => {
  await client.end()
  await db.close()
  await offlineDb.close()
})

describe('GET /catalog', () => {
  beforeEach(async () => {
    await clearDatabase(client)
    await seed(db)
  })

  const getCatalog = async () => {
    const response = await app.request('/catalog', fromProxy)
    expect(response.status).toBe(200)
    return (await response.json()) as Catalog
  }

  test("CMD-8 : renvoie les 9 produits d'exemple sans connexion", async () => {
    const { categories } = await getCatalog()
    expect(categories.map(({ name, products }) => [name, products.map((product) => product.name)])).toEqual([
      ['Bœuf', ['Entrecôte', 'Paleron', 'Steak haché']],
      ['Veau', ['Escalope de veau', 'Osso buco']],
      ['Agneau', ["Côtelettes d'agneau", "Gigot d'agneau"]],
      ['Volaille', ['Cuisse de poulet', 'Filet de poulet']],
    ])
  })

  test('CAT-10 : ne révèle le stock que s’il est bas', async () => {
    const { categories } = await getCatalog()
    const stocks = Object.fromEntries(
      categories.flatMap(({ products }) => products.map(({ name, variants }) => [name, variants[0]?.stock])),
    )
    expect(stocks).toMatchObject({
      Entrecôte: { status: 'available' },
      'Steak haché': { status: 'low', remainingGrams: 4_000 },
      'Osso buco': { status: 'out' },
    })
    expect(stocks.Entrecôte).not.toHaveProperty('remainingGrams')
  })

  test('CAT-8, CAT-12 : suit les changements de la base', async () => {
    await client.query(`UPDATE products SET is_active = false WHERE name IN ('Paleron', 'Osso buco', 'Escalope de veau')`)
    const { categories } = await getCatalog()
    expect(categories.map(({ name }) => name)).toEqual(['Bœuf', 'Agneau', 'Volaille'])
    expect(categories[0]?.products.map(({ name }) => name)).toEqual(['Entrecôte', 'Steak haché'])
  })

  test('renvoie un catalogue vide si la base est vide', async () => {
    await clearDatabase(client)
    expect(await getCatalog()).toEqual({ categories: [] })
  })
})

describe('GET /health', () => {
  test('répond 200 quand PostgreSQL répond', async () => {
    const response = await app.request('/health')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ status: 'ok', version: 'abc123' })
  })

  test('répond 503 quand PostgreSQL ne répond pas', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await offlineApp.request('/health')
    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ error: { code: 'database_unavailable' } })
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })
})

describe('base bloquée', () => {
  // Accepte la connexion comme PostgreSQL, puis ne répond à aucune requête.
  const authenticatedAndReady = Buffer.from('520000000800000000' + '5a0000000549', 'hex')
  const frozen = createServer((socket) => socket.once('data', () => socket.write(authenticatedAndReady)))
  let frozenDb: Db

  beforeAll(async () => {
    frozen.listen(0, '127.0.0.1')
    await once(frozen, 'listening')
    frozenDb = createDb(`postgresql://test:test@127.0.0.1:${(frozen.address() as AddressInfo).port}/none`, 200)
  })
  afterAll(async () => {
    await frozenDb.close()
    frozen.close()
  })

  test('GET /health répond 503 au lieu d’attendre sans fin', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await createApp({ db: frozenDb, ...options }).request('/health')
    expect(response.status).toBe(503)
    expect(String(log.mock.calls[0]?.[1])).toContain('timeout')
    log.mockRestore()
  })
})

describe('DT-30, DT-31 : migrations', () => {
  const known = readKnownMigrations()
  const health = (knownMigrations: Migration[], database = db) =>
    createApp({ db: database, ...options, knownMigrations }).request('/health')

  test('le code connaît au moins une migration', () => {
    expect(known).not.toHaveLength(0)
  })

  test("répond 503 s'il manque une migration, et donne son nom dans les journaux", async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await health([...known, { name: '20990101T0000_next', hash: 'unknown' }])
    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ error: { code: 'migration_missing' } })
    expect(log.mock.calls[0]).toContain('20990101T0000_next')
    log.mockRestore()
  })

  test('accepte une base plus récente que le code', async () => {
    expect((await health(known.slice(0, -1))).status).toBe(200)
  })

  test("répond 503 si la base n'a jamais été migrée", async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const emptyUrl = new URL(url)
    emptyUrl.pathname = 'template1'
    const emptyDb = createDb(emptyUrl.href)
    const response = await health(known, emptyDb)
    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ error: { code: 'migration_missing' } })
    await emptyDb.close()
    log.mockRestore()
  })
})

describe('AUT-11 : secret partagé', () => {
  test.each([
    ['sans secret', {}],
    ['avec un mauvais secret', { 'X-Proxy-Secret': 'faux' }],
    ['avec le début du secret', { 'X-Proxy-Secret': proxySecret.slice(0, -1) }],
  ])('refuse une requête %s', async (_, headers) => {
    for (const path of ['/catalog', '/inconnu']) {
      const response = await app.request(path, { headers })
      expect(response.status).toBe(403)
      expect(await response.json()).toMatchObject({ error: { code: 'forbidden' } })
    }
  })

  test("GET /health reste accessible à l'hébergeur", async () => {
    expect((await app.request('/health')).status).toBe(200)
  })
})

describe('DT-26 : erreurs', () => {
  test('une adresse inconnue répond 404', async () => {
    const response = await app.request('/inconnu', fromProxy)
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({
      error: { code: 'not_found', message: "Cette adresse n'existe pas." },
    })
  })

  test('une erreur interne répond 500, sans détail technique', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await offlineApp.request('/catalog', fromProxy)
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: { code: 'internal_error', message: 'Une erreur est survenue. Réessayez plus tard.' },
    })
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })
})
