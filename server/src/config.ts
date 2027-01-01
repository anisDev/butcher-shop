import { existsSync } from 'node:fs'
import { join } from 'node:path'

const envFile = join(import.meta.dirname, '../../.env')

// En développement, les valeurs viennent du fichier .env à la racine du projet.
// Une variable déjà définie garde la priorité.
if (existsSync(envFile)) process.loadEnvFile(envFile)

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL est absente. La définir dans .env, comme dans .env.example.')
  }
  return url
}
