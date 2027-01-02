import type { z } from 'zod'
import { BusinessError } from './errors.ts'

/** Contrôle des données reçues. Le refus donne un message par champ, pour l'afficher au bon endroit. */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input)
  if (result.success) return result.data

  const fields: Record<string, string> = {}
  for (const { path, message } of result.error.issues) {
    if (path[0] !== undefined) fields[String(path[0])] ??= message
  }
  throw new BusinessError('invalid_input', 'Certaines informations sont manquantes ou incorrectes.', fields)
}
