import type { Db } from '../db/client.ts'

export function createHealthRepository(db: Db) {
  return {
    async ping(): Promise<void> {
      await db.query(db.raw.sql`SELECT 1 AS ok`.returnsRow({ ok: 'pg/int4@1' }).build())
    },
  }
}

export type HealthRepository = ReturnType<typeof createHealthRepository>
