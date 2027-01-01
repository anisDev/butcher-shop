import type { Client } from 'pg'

/** Vide toutes les tables de la base de test. */
export async function clearDatabase(client: Client) {
  await client.query('TRUNCATE categories, users RESTART IDENTITY CASCADE')
}
