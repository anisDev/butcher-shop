import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'

const COST = 10 // DT-29
/** bcrypt ignore tout ce qui suit (AUT-5). */
export const MAX_PASSWORD_BYTES = 72

// Empreinte d'un mot de passe que personne ne connaît.
const decoyHash = bcrypt.hash(randomBytes(32).toString('base64'), COST)

export const hashPassword = (password: string) => bcrypt.hash(password, COST)

/**
 * Sans empreinte, le calcul est fait quand même : le temps de réponse ne révèle pas
 * si l'adresse existe (AUT-9).
 */
export async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? (await decoyHash))
  return matches && hash !== undefined && Buffer.byteLength(password) <= MAX_PASSWORD_BYTES
}
