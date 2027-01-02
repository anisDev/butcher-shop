import { createHash, randomBytes } from 'node:crypto'
import { isIPv6 } from 'node:net'
import type { SessionRepository } from '../repositories/sessions.ts'
import type { UserRepository, UserRole } from '../repositories/users.ts'
import { adminInput, loginInput, registrationInput } from './account-input.ts'
import { createAttemptLimiter } from './attempt-limiter.ts'
import { BusinessError } from './errors.ts'
import { parseInput } from './input.ts'
import { hashPassword, verifyPassword } from './password.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
export const SESSION_DURATION_MS = 7 * 24 * HOUR // AUT-6

export type User = {
  id: number
  email: string
  fullName: string
  phone: string | null
  role: UserRole
}

type Dependencies = {
  users: UserRepository
  sessions: SessionRepository
  now?: () => number
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Un même visiteur dispose de toutes les adresses IPv6 qui ont le même début (/64). */
export function getVisitorKey(ip: string): string {
  if (!isIPv6(ip) || ip.includes('.')) return ip
  const [start = '', end] = ip.split('::')
  const first = start.split(':').filter(Boolean)
  const last = end?.split(':').filter(Boolean) ?? []
  const zeros = Array<string>(8 - first.length - last.length).fill('0')
  return [...first, ...zeros, ...last].slice(0, 4).join(':')
}

export function createAccountService({ users, sessions, now = Date.now }: Dependencies) {
  // AUT-10
  const failuresByEmail = createAttemptLimiter(5, 15 * MINUTE, now)
  const failuresByVisitor = createAttemptLimiter(5, 15 * MINUTE, now)
  const registrationsByVisitor = createAttemptLimiter(5, HOUR, now)

  /** Renvoie le jeton à donner au navigateur. La base n'en garde que l'empreinte (AUT-7). */
  async function openSession(userId: number): Promise<string> {
    const token = randomBytes(32).toString('base64url')
    await sessions.create({
      userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(now() + SESSION_DURATION_MS),
    })
    return token
  }

  /** Compte un essai pour l'adresse e-mail et pour le visiteur. Renvoie de quoi l'annuler. */
  function takeLoginAttempt(email: string, ip: string): () => void {
    // L'adresse IP est inconnue en développement : seule l'adresse e-mail est alors limitée.
    const undoVisitor = ip ? failuresByVisitor.take(getVisitorKey(ip)) : () => {}
    const undoEmail = undoVisitor && failuresByEmail.take(email)
    if (!undoEmail) {
      undoVisitor?.()
      throw new BusinessError('too_many_attempts', 'Trop d’essais. Réessayez dans 15 minutes.')
    }
    return () => {
      undoVisitor()
      undoEmail()
    }
  }

  return {
    /** Crée un client et le connecte. Le rôle ne vient jamais de la demande (USR-6). */
    async register(input: unknown, ip: string): Promise<{ user: User; token: string }> {
      const { password, ...profile } = parseInput(registrationInput, input)
      const undoAttempt = ip ? registrationsByVisitor.take(getVisitorKey(ip)) : () => {}
      if (!undoAttempt) {
        throw new BusinessError('too_many_attempts', 'Trop d’inscriptions. Réessayez dans une heure.')
      }

      let user
      try {
        user = await users.create({ ...profile, passwordHash: await hashPassword(password), role: 'client' })
      } catch (error) {
        // Une panne n'est pas une inscription.
        undoAttempt()
        throw error
      }
      if (!user) {
        const message = 'Cette adresse e-mail a déjà un compte.'
        throw new BusinessError('email_taken', message, { email: message })
      }
      return { user, token: await openSession(user.id) }
    },

    async login(input: unknown, ip: string): Promise<{ user: User; token: string }> {
      const { email, password } = parseInput(loginInput, input)
      const undoAttempt = takeLoginAttempt(email, ip)

      let found
      let isValid
      try {
        found = await users.findByEmail(email)
        isValid = await verifyPassword(password, found?.passwordHash)
      } catch (error) {
        // Une panne n'est pas un mauvais mot de passe.
        undoAttempt()
        throw error
      }
      if (!found || !isValid) {
        throw new BusinessError('invalid_credentials', 'Adresse e-mail ou mot de passe incorrect.') // AUT-9
      }
      undoAttempt()

      await sessions.deleteExpired(new Date(now()))
      const { passwordHash: _, ...user } = found
      return { user, token: await openSession(user.id) }
    },

    async logout(token: string): Promise<void> {
      await sessions.deleteByTokenHash(hashToken(token))
    },

    /** Renvoie l'utilisateur connecté, ou null si la session n'existe pas ou a expiré. */
    async findUser(token: string | undefined): Promise<User | null> {
      if (!token) return null
      const session = await sessions.findByTokenHash(hashToken(token))
      return session && session.expiresAt.getTime() > now() ? session.user : null
    },

    /** Vérifie la session, puis le rôle si l'action en demande un (AUT-8). */
    async authorize(token: string | undefined, role?: UserRole): Promise<User> {
      const user = await this.findUser(token)
      if (!user) throw new BusinessError('unauthenticated', 'Connectez-vous pour continuer.')
      if (role && user.role !== role) throw new BusinessError('access_denied', 'Accès refusé.')
      return user
    },

    /** Réservé à la commande admin:create (USR-7). Aucune route ne doit l'appeler. */
    async createAdmin(input: unknown): Promise<User> {
      const { password, ...profile } = parseInput(adminInput, input)
      const user = await users.create({
        ...profile,
        phone: null,
        passwordHash: await hashPassword(password),
        role: 'admin',
      })
      if (!user) throw new BusinessError('email_taken', 'Cette adresse e-mail a déjà un compte.')
      return user
    },
  }
}

export type AccountService = ReturnType<typeof createAccountService>
