import type { Db } from '../db/client.ts'
import { isUniqueViolation } from '../db/errors.ts'

export type UserRole = 'client' | 'admin'

export type NewUser = {
  email: string
  passwordHash: string
  fullName: string
  phone: string | null
  role: UserRole
}

export function createUserRepository(db: Db) {
  return {
    async findByEmail(email: string) {
      return await db.orm.public.User.select('id', 'email', 'fullName', 'phone', 'role', 'passwordHash').first({ email })
    },

    /** Renvoie null si l'adresse est déjà utilisée. La base décide, même pour deux demandes simultanées (USR-8). */
    async create(user: NewUser) {
      try {
        return await db.orm.public.User.select('id', 'email', 'fullName', 'phone', 'role').create(user)
      } catch (error) {
        if (isUniqueViolation(error)) return null
        throw error
      }
    },
  }
}

export type UserRepository = ReturnType<typeof createUserRepository>
