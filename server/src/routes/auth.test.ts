import { Hono } from 'hono'
import { Client } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, inject, test, vi } from 'vitest'
import { clearDatabase } from '../../test/database.ts'
import { createApp } from '../app.ts'
import { createDb } from '../db/client.ts'
import { createSessionRepository } from '../repositories/sessions.ts'
import { createUserRepository } from '../repositories/users.ts'
import { createAccountService } from '../services/accounts.ts'
import { handleError } from './errors.ts'
import { requireUser, type SessionEnv } from './session.ts'

const proxySecret = 'secret-de-test-assez-long-pour-etre-accepte'
const site = 'https://site.example'
const url = inject('databaseUrl')
const client = new Client({ connectionString: url })
const db = createDb(url)
const camille = {
  email: 'camille@exemple.invalid',
  password: 'une phrase de passe',
  fullName: 'Camille Martin',
  phone: '01 99 00 12 34',
}
const profile = { email: camille.email, fullName: 'Camille Martin', phone: '+33199001234', role: 'client' }

let app: ReturnType<typeof createApp>

beforeAll(() => client.connect())
afterAll(async () => {
  await client.end()
  await db.close()
})
beforeEach(async () => {
  await clearDatabase(client)
  app = createApp({ db, proxySecret, version: 'test' })
})

type Options = { body?: unknown; cookie?: string; headers?: Record<string, string> }

const post = (path: string, { body, cookie = '', headers }: Options = {}) =>
  app.request(path, {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: { 'X-Proxy-Secret': proxySecret, 'X-Site-Origin': site, Origin: site, Cookie: cookie, ...headers },
  })
const me = (cookie = '') => app.request('/auth/me', { headers: { 'X-Proxy-Secret': proxySecret, Cookie: cookie } })
const cookieOf = (response: Response) => response.headers.get('Set-Cookie')!.split(';')[0]!
const errorCode = async (response: Response) => ((await response.json()) as { error: { code: string } }).error.code

test('USR-1 : s’inscrire, se déconnecter puis se reconnecter', async () => {
  const registration = await post('/auth/register', { body: camille })
  expect(registration.status).toBe(201)
  expect(await registration.json()).toEqual({ user: profile })
  const cookie = cookieOf(registration)
  expect(await (await me(cookie)).json()).toEqual({ user: profile })

  const logout = await post('/auth/logout', { cookie })
  expect(logout.status).toBe(204)
  expect(logout.headers.get('Set-Cookie')).toContain('Max-Age=0')
  expect((await me(cookie)).status).toBe(401)

  const login = await post('/auth/login', { body: camille })
  expect(login.status).toBe(200)
  expect(await login.json()).toEqual({ user: profile })
  expect((await me(cookieOf(login))).status).toBe(200)
})

test('AUT-7 : protège le cookie et interdit le cache', async () => {
  const response = await post('/auth/register', { body: camille })
  const cookie = response.headers.get('Set-Cookie')
  expect(cookie).toMatch(/^__Host-session=[\w-]{43};/)
  for (const attribute of ['Max-Age=604800', 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax']) {
    expect(cookie).toContain(attribute)
  }
  expect(response.headers.get('Cache-Control')).toBe('no-store')
  expect((await me()).headers.get('Cache-Control')).toBe('no-store')
})

test('AUT-9 : même réponse pour une adresse inconnue et un mauvais mot de passe', async () => {
  await post('/auth/register', { body: camille })
  const answers = await Promise.all(
    [{ email: 'inconnu@exemple.invalid' }, { password: 'un mauvais mot de passe' }].map(async (change) => {
      const response = await post('/auth/login', { body: { ...camille, ...change } })
      return { status: response.status, headers: [...response.headers], body: await response.text() }
    }),
  )
  expect(answers[0]!.status).toBe(401)
  expect(answers[0]).toEqual(answers[1])
})

test('se reconnecter ferme l’ancienne session de ce navigateur', async () => {
  const cookie = cookieOf(await post('/auth/register', { body: camille }))
  await post('/auth/login', { body: camille, cookie })
  expect((await me(cookie)).status).toBe(401)
})

test('un utilisateur connecté ne crée pas un autre compte', async () => {
  const cookie = cookieOf(await post('/auth/register', { body: camille }))
  const response = await post('/auth/register', { body: { ...camille, email: 'b@exemple.invalid' }, cookie })
  expect(response.status).toBe(409)
  expect(await errorCode(response)).toBe('already_authenticated')
})

test('AUT-10 : répond 429 et utilise l’adresse IP donnée par le site', async () => {
  const attempt = (index: number, ip: string) =>
    post('/auth/login', { body: { ...camille, email: `c${index}@exemple.invalid` }, headers: { 'X-Client-IP': ip } })
  for (let index = 0; index < 5; index++) expect((await attempt(index, '203.0.113.7')).status).toBe(401)
  expect((await attempt(5, '203.0.113.7')).status).toBe(429)
  expect((await attempt(5, '203.0.113.8')).status).toBe(401)
})

describe('données reçues', () => {
  test.each(['', '{', 'null', '[]'])('refuse le contenu « %s »', async (body) => {
    const response = await post('/auth/login', { body })
    expect(response.status).toBe(400)
    expect(await errorCode(response)).toBe('invalid_input')
  })

  test('donne les champs incorrects', async () => {
    const response = await post('/auth/register', { body: { ...camille, password: 'court' } })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      error: {
        code: 'invalid_input',
        message: expect.any(String),
        fields: { password: 'Choisissez au moins 12 caractères.' },
      },
    })
  })

  test('refuse un contenu trop volumineux', async () => {
    const response = await post('/auth/login', { body: { ...camille, fullName: 'a'.repeat(200_000) } })
    expect(response.status).toBe(413)
  })
})

describe('AUT-12 : origine', () => {
  test.each<[string, Record<string, string>]>([
    ['un autre site', { Origin: 'https://evil.example' }],
    ['une origine cachée', { Origin: 'null' }],
    ['une origine absente', { Origin: '' }],
    ['deux en-têtes vides', { Origin: '', 'X-Site-Origin': '' }],
    ['un relais sans adresse', { 'X-Site-Origin': '' }],
  ])('refuse une demande avec %s', async (_, headers) => {
    const response = await post('/auth/register', { body: camille, headers })
    expect(response.status).toBe(403)
    expect(await errorCode(response)).toBe('forbidden_origin')
    expect((await client.query('SELECT id FROM users')).rows).toEqual([])
  })
})

describe('AUT-8, USR-4 : endpoint réservé à l’administrateur', () => {
  // Les premiers vrais endpoints d'administration arrivent avec T08.
  const accounts = createAccountService({
    users: createUserRepository(db),
    sessions: createSessionRepository(db),
  })
  const adminApp = new Hono<SessionEnv>()
    .use(requireUser(accounts, 'admin'))
    .get('/', (c) => c.json({ name: c.get('user').fullName }))
    .onError(handleError)
  const open = (token: string) => adminApp.request('/', { headers: { Cookie: `__Host-session=${token}` } })

  test('401 pour un visiteur, 403 pour un client, 200 pour un administrateur', async () => {
    const { token: clientToken } = await accounts.register(camille, '')
    const admin = { email: 'chef@exemple.invalid', password: camille.password, fullName: 'Chef' }
    await accounts.createAdmin(admin)
    const { token: adminToken } = await accounts.login(admin, '')

    expect((await adminApp.request('/')).status).toBe(401)
    expect((await open('inconnu')).status).toBe(401)
    expect((await open(clientToken)).status).toBe(403)
    const response = await open(adminToken)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ name: 'Chef' })
  })
})

test.each(['login', 'register'])('DT-26, AUT-10 : une panne pendant %s ne révèle rien et ne compte pas', async (path) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const offlineDb = createDb('postgresql://secret-user:secret-password@127.0.0.1:1/none')
  app = createApp({ db: offlineDb, proxySecret, version: 'test' })
  for (let index = 0; index < 6; index++) {
    const response = await post(`/auth/${path}`, { body: camille, headers: { 'X-Client-IP': '203.0.113.7' } })
    expect(response.status).toBe(500)
    expect(await errorCode(response)).toBe('internal_error')
  }
  await offlineDb.close()
  log.mockRestore()
})
