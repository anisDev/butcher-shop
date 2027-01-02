import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { BusinessError, type BusinessErrorCode } from '../services/errors.ts'

const statuses: Record<BusinessErrorCode, ContentfulStatusCode> = {
  invalid_input: 400,
  invalid_credentials: 401,
  unauthenticated: 401,
  access_denied: 403,
  already_authenticated: 409,
  email_taken: 409,
  too_many_attempts: 429,
}

/** Format commun de toutes les erreurs (DT-26), décrit dans docs/technique/api.md. */
export function sendError(
  c: Context,
  status: ContentfulStatusCode,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  // Sans champ incorrect, « fields » est absent de la réponse.
  return c.json({ error: { code, message, fields } }, status)
}

/** Traduit le refus d'un service en réponse HTTP. Le détail d'une panne reste dans les journaux. */
export function handleError(error: Error, c: Context) {
  if (error instanceof BusinessError) {
    return sendError(c, statuses[error.code], error.code, error.message, error.fields)
  }
  console.error(error)
  return sendError(c, 500, 'internal_error', 'Une erreur est survenue. Réessayez plus tard.')
}
