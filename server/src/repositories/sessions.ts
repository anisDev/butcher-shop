import type { Db } from '../db/client.ts'

export function createSessionRepository(db: Db) {
  const { Session } = db.orm.public

  return {
    async create(session: { userId: number; tokenHash: string; expiresAt: Date }) {
      await Session.create(session)
    },

    async findByTokenHash(tokenHash: string) {
      return await Session.select('expiresAt')
        .include('user', (user) => user.select('id', 'email', 'fullName', 'phone', 'role'))
        .first({ tokenHash })
    },

    async deleteByTokenHash(tokenHash: string) {
      await Session.where({ tokenHash }).deleteAll()
    },

    async deleteExpired(now: Date) {
      await Session.where((session) => session.expiresAt.lte(now)).deleteAll()
    },
  }
}

export type SessionRepository = ReturnType<typeof createSessionRepository>
