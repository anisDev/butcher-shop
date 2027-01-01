import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const directory = join(import.meta.dirname, '../../prisma/migrations/app')

export type Migration = { name: string; hash: string }

/** Les migrations que ce code connaît, donc celles dont il a besoin dans la base. */
export function readKnownMigrations(): Migration[] {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'refs')
    .map(({ name }) => {
      const file = readFileSync(join(directory, name, 'migration.json'), 'utf8')
      return { name, hash: (JSON.parse(file) as { migrationHash: string }).migrationHash }
    })
}
