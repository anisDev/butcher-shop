import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { SESSION_DURATION_MS, type AccountService, type User } from '../services/accounts.ts'
import type { UserRole } from '../repositories/users.ts'

const COOKIE = 'session'
// Le préfixe __Host- interdit à un autre site du même domaine d'écrire ce cookie.
const prefix = { prefix: 'host' } as const

export const getSessionToken = (c: Context) => getCookie(c, COOKIE, 'host')

export function setSessionToken(c: Context, token: string) {
  // AUT-7
  setCookie(c, COOKIE, token, {
    ...prefix,
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    maxAge: SESSION_DURATION_MS / 1000,
  })
}

export const clearSessionToken = (c: Context) => void deleteCookie(c, COOKIE, { ...prefix, path: '/', secure: true })

export type SessionEnv = { Variables: { user: User } }

/**
 * Protège un endpoint (AUT-8). La route lit ensuite l'utilisateur avec c.get('user').
 * Sans rôle, tout utilisateur connecté est accepté.
 */
export const requireUser = (accounts: AccountService, role?: UserRole) =>
  createMiddleware<SessionEnv>(async (c, next) => {
    c.set('user', await accounts.authorize(getSessionToken(c), role))
    await next()
  })
