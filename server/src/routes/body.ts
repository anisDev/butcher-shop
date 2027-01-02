import type { Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { BusinessError } from '../services/errors.ts'
import { sendError } from './errors.ts'

/** Largement assez pour un formulaire ou une commande. */
export const limitBody = bodyLimit({
  maxSize: 100 * 1024,
  onError: (c) => sendError(c, 413, 'payload_too_large', 'Cette demande est trop volumineuse.'),
})

/** Lit le contenu JSON. Le service contrôle ensuite chaque champ. */
export async function readJson(c: Context): Promise<unknown> {
  try {
    return await c.req.json()
  } catch {
    throw new BusinessError('invalid_input', "Le contenu de la demande n'est pas du JSON.")
  }
}
