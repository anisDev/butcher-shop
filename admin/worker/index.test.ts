import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import worker from './index.ts'

const env = { SERVER_URL: 'https://server.example', PROXY_SECRET: 'secret-de-test' }
const fetchMock = vi.fn<(request: Request) => Promise<Response>>()

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true }))
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const call = (path: string, init?: RequestInit) => worker.fetch(new Request(`https://site.example${path}`, init), env)
const relayed = () => fetchMock.mock.calls[0]![0]

test('relaie la méthode, le chemin, les paramètres et le contenu', async () => {
  await call('/api/orders?page=2', { method: 'POST', body: '{"a":1}', headers: { Cookie: 'session=1' } })
  expect(relayed().method).toBe('POST')
  expect(relayed().url).toBe('https://server.example/orders?page=2')
  expect(relayed().headers.get('Cookie')).toBe('session=1')
  expect(await relayed().text()).toBe('{"a":1}')
})

test('AUT-11 : ajoute le secret, même si le visiteur en envoie un autre', async () => {
  await call('/api/catalog', { headers: { 'X-Proxy-Secret': 'faux' } })
  expect(relayed().headers.get('X-Proxy-Secret')).toBe('secret-de-test')
})

test("transmet l'adresse IP donnée par Cloudflare, pas celle inventée par le visiteur", async () => {
  await call('/api/catalog', { headers: { 'X-Client-IP': '1.1.1.1', 'CF-Connecting-IP': '203.0.113.7' } })
  expect(relayed().headers.get('X-Client-IP')).toBe('203.0.113.7')
  await call('/api/catalog', { headers: { 'X-Client-IP': '1.1.1.1' } })
  expect(fetchMock.mock.calls[1]![0].headers.get('X-Client-IP')).toBe('')
})

test('AUT-12 : donne l’adresse du site, même si le visiteur en envoie une autre', async () => {
  const headers = { Origin: 'https://evil.example', 'X-Site-Origin': 'https://evil.example' }
  await call('/api/auth/login', { method: 'POST', headers })
  expect(relayed().headers.get('X-Site-Origin')).toBe('https://site.example')
  expect(relayed().headers.get('Origin')).toBe('https://evil.example')
})

test.each(['/api//evil.example/x', '/api/@evil.example', '/api/\\evil.example'])(
  "n'envoie jamais le secret à un autre site : %s",
  async (path) => {
    await call(path)
    expect(new URL(relayed().url).origin).toBe('https://server.example')
  },
)

test.each([200, 403, 404, 500, 503])('rend la réponse JSON %i de server sans la changer', async (status) => {
  fetchMock.mockResolvedValue(Response.json({ code: 'x' }, { status, headers: { 'Set-Cookie': 'session=1' } }))
  const response = await call('/api/catalog')
  expect(response.status).toBe(status)
  expect(response.headers.get('Set-Cookie')).toBe('session=1')
  expect(await response.json()).toEqual({ code: 'x' })
})

test('rend une réponse 204, qui est vide', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
  expect((await call('/api/auth/logout', { method: 'POST' })).status).toBe(204)
})

test.each([
  ["la page d'attente de l'hébergeur", async () => new Response('<html>', { headers: { 'Content-Type': 'text/html' } })],
  ['une panne', async () => Promise.reject(new TypeError('fetch failed'))],
])('répond 503 server_starting pour %s', async (_, answer) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  fetchMock.mockImplementation(answer)
  const response = await call('/api/catalog')
  expect(response.status).toBe(503)
  expect(await response.json()).toMatchObject({ error: { code: 'server_starting' } })
})
