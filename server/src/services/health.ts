import type { HealthRepository } from '../repositories/health.ts'

export function createHealthService(repository: HealthRepository) {
  return {
    async isDatabaseReachable(): Promise<boolean> {
      try {
        await repository.ping()
        return true
      } catch (error) {
        console.error('PostgreSQL ne répond pas :', error)
        return false
      }
    },
  }
}

export type HealthService = ReturnType<typeof createHealthService>
