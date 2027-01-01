import type { Migration } from '../db/migrations.ts'
import type { HealthRepository } from '../repositories/health.ts'

export type Health = 'ok' | 'database_unavailable' | 'migration_missing'

export function createHealthService(repository: HealthRepository, knownMigrations: Migration[]) {
  return {
    /** Une base plus récente que le code est acceptée (DT-30, DT-31). */
    async check(): Promise<Health> {
      try {
        const applied = new Set(await repository.findAppliedMigrations())
        const missing = knownMigrations.filter(({ hash }) => !applied.has(hash))
        if (missing.length === 0) return 'ok'
        console.error('Migrations à appliquer :', missing.map(({ name }) => name).join(', '))
        return 'migration_missing'
      } catch (error) {
        console.error('PostgreSQL ne répond pas :', error)
        return 'database_unavailable'
      }
    },
  }
}

export type HealthService = ReturnType<typeof createHealthService>
