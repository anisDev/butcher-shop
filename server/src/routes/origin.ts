import { createMiddleware } from 'hono/factory'
import { sendError } from './errors.ts'

const readOnlyMethods = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Une requête qui modifie des données doit venir d'une page du site qui la relaie (AUT-12).
 * Le navigateur écrit Origin, et le relais du site écrit X-Site-Origin : une page ne peut changer ni l'un ni l'autre.
 */
export const requireSameOrigin = createMiddleware(async (c, next) => {
  const origin = c.req.header('Origin')
  if (!readOnlyMethods.has(c.req.method) && (!origin || origin !== c.req.header('X-Site-Origin'))) {
    return sendError(c, 403, 'forbidden_origin', 'Cette action doit être faite depuis le site.')
  }
  await next()
})
