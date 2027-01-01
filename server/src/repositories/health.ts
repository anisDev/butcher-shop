import type { Db } from '../db/client.ts'

export function createHealthRepository(db: Db) {
  return {
    /** Les empreintes des migrations appliquées, que Prisma enregistre dans la base. */
    async findAppliedMigrations(): Promise<string[]> {
      // Cette table n'existe pas dans une base neuve.
      const [ledger] = await db.query(
        db.raw.sql`SELECT to_regclass('prisma.ledger') IS NOT NULL AS exists`
          .returnsRow({ exists: 'pg/bool@1' })
          .build(),
      )
      if (!ledger?.exists) return []

      const rows = await db.query(
        db.raw.sql`SELECT migration_hash AS hash FROM prisma.ledger WHERE space = 'app'`
          .returnsRow({ hash: 'pg/text@1' })
          .build(),
      )
      return rows.map((row) => row.hash)
    },
  }
}

export type HealthRepository = ReturnType<typeof createHealthRepository>
