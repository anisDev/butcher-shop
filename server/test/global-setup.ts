import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { Client } from 'pg'
import type { TestProject } from 'vitest/node'
import { getDatabaseUrl } from '../src/config.ts'

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string
  }
}

/**
 * Crée une base de test neuve à côté de la base de développement, puis y applique les migrations.
 * Le suffixe « _test » garantit que la base de développement n'est jamais touchée.
 */
export default async function setup(project: TestProject) {
  const developmentUrl = getDatabaseUrl()
  const testUrl = new URL(developmentUrl)
  const testName = `${testUrl.pathname.slice(1)}_test`
  testUrl.pathname = testName

  const client = new Client({ connectionString: developmentUrl })
  await client.connect()
  try {
    const name = client.escapeIdentifier(testName)
    await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`)
    await client.query(`CREATE DATABASE ${name}`)
  } finally {
    await client.end()
  }

  execFileSync('npm', ['run', 'db:migrate', '--', '--no-advance-ref'], {
    cwd: join(import.meta.dirname, '..'),
    env: { ...process.env, DATABASE_URL: testUrl.href },
    stdio: 'pipe',
  })

  project.provide('databaseUrl', testUrl.href)
}
