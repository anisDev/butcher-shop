import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'
import type { Contract } from '../../prisma/contract.d.ts'
import contractJson from '../../prisma/contract.json' with { type: 'json' }

const contract = contractFromJson<Contract>(contractJson)

/** Si PostgreSQL ne répond pas dans le délai, échouer plutôt que faire attendre l'utilisateur sans fin. */
export function createDb(databaseUrl: string, timeoutMs = 5_000) {
  const url = new URL(databaseUrl)
  // Une base bloquée accepte les requêtes sans y répondre : pg limite leur durée avec ce paramètre.
  url.searchParams.set('query_timeout', String(timeoutMs))

  return postgres({
    contract,
    url: url.href,
    poolOptions: { connectionTimeoutMillis: timeoutMs },
  })
}

export type Db = ReturnType<typeof createDb>
