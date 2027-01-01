import { createHash, timingSafeEqual } from 'node:crypto'
import { createMiddleware } from 'hono/factory'
import { sendError } from './errors.ts'

const hash = (value: string) => createHash('sha256').update(value).digest()

/** N'accepte que les requêtes relayées par store et admin, qui connaissent le secret (AUT-11). */
export function requireProxySecret(secret: string) {
  const expected = hash(secret)

  return createMiddleware(async (c, next) => {
    // Comparer des empreintes, en temps constant, ne révèle ni la longueur ni le début du secret.
    if (!timingSafeEqual(hash(c.req.header('X-Proxy-Secret') ?? ''), expected)) {
      return sendError(c, 403, 'forbidden', "Cette adresse n'est pas accessible directement.")
    }
    await next()
  })
}
