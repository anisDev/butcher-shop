import { beforeEach, expect, test, vi, type Mock } from 'vitest'
import { get } from './client'

const starting = () =>
  Response.json({ error: { code: 'server_starting', message: 'Le service démarre.' } }, { status: 503 })

const never = new AbortController().signal
let fetchMock: Mock<typeof fetch>

beforeEach(() => {
  vi.useFakeTimers()
  fetchMock = vi.spyOn(globalThis, 'fetch')
})

test('réessaie tant que server démarre', async () => {
  fetchMock
    .mockResolvedValueOnce(starting())
    .mockResolvedValueOnce(starting())
    .mockResolvedValueOnce(Response.json({ ok: true }))
  const result = get('/catalog', never)
  await vi.advanceTimersByTimeAsync(6_000)
  await expect(result).resolves.toEqual({ ok: true })
  expect(fetchMock).toHaveBeenCalledTimes(3)
  expect(fetchMock.mock.calls[0][0]).toBe('/api/catalog')
})

test('abandonne après 90 secondes', async () => {
  fetchMock.mockImplementation(async () => starting())
  const result = expect(get('/catalog', never)).rejects.toMatchObject({ code: 'server_starting' })
  await vi.advanceTimersByTimeAsync(87_000)
  const calls = fetchMock.mock.calls.length
  await vi.advanceTimersByTimeAsync(60_000)
  await result
  expect(calls).toBeGreaterThan(25)
  expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(31)
})

test('arrête les essais quand le visiteur quitte la page', async () => {
  fetchMock.mockImplementation(async () => starting())
  const controller = new AbortController()
  const result = expect(get('/catalog', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  await vi.advanceTimersByTimeAsync(1_000)
  controller.abort()
  await vi.advanceTimersByTimeAsync(10_000)
  await result
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test.each([
  ['une erreur de server', () => Response.json({ error: { code: 'internal_error', message: 'Oups.' } }, { status: 500 }), 'internal_error'],
  ['une réponse illisible', () => new Response('<html>', { status: 502 }), 'unexpected_response'],
])('ne réessaie pas après %s', async (_, response, code) => {
  fetchMock.mockResolvedValue(response())
  await expect(get('/catalog', never)).rejects.toMatchObject({ code })
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('explique une connexion coupée', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
  await expect(get('/catalog', never)).rejects.toMatchObject({ code: 'network_error' })
})
