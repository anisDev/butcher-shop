import { existsSync } from 'node:fs'
import { join } from 'node:path'

const envFile = join(import.meta.dirname, '../../.env')

// En développement, les valeurs viennent du fichier .env à la racine du projet.
// Une variable déjà définie garde la priorité.
if (existsSync(envFile)) process.loadEnvFile(envFile)

type Env = Record<string, string | undefined>

export type Config = {
  host: string
  port: number
  databaseUrl: string
  allowedOrigins: string[]
}

function required(env: Env, name: string): string {
  const value = env[name]
  if (!value) {
    throw new Error(`${name} est absente. La définir dans .env, comme dans .env.example.`)
  }
  return value
}

export function getDatabaseUrl(env: Env = process.env): string {
  const url = required(env, 'DATABASE_URL')
  // L'erreur de new URL() contient l'adresse entière, donc le mot de passe : ne jamais la laisser s'afficher.
  if (!URL.canParse(url)) {
    throw new Error('DATABASE_URL est incorrecte. Un caractère spécial dans le mot de passe doit être encodé.')
  }
  return url
}

export function getConfig(env: Env = process.env): Config {
  const port = Number(required(env, 'PORT'))
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('PORT doit être un nombre entre 1 et 65535.')
  }

  const allowedOrigins = required(env, 'ALLOWED_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
  for (const origin of allowedOrigins) {
    // Le navigateur envoie une origine exacte : ni chemin, ni « / » à la fin.
    if (!URL.canParse(origin) || new URL(origin).origin !== origin) {
      throw new Error(`ALLOWED_ORIGINS contient une origine incorrecte : « ${origin} ».`)
    }
  }

  return {
    // Par défaut, server n'est accessible que depuis cette machine.
    host: env.HOST || '127.0.0.1',
    port,
    databaseUrl: getDatabaseUrl(env),
    allowedOrigins,
  }
}
