import { inspect } from 'node:util'
import { expect, test } from 'vitest'
import { getConfig, getDatabaseUrl } from './config.ts'

const env = {
  PORT: '3000',
  DATABASE_URL: 'postgresql://localhost/test',
  PROXY_SECRET: 'x'.repeat(32),
}

test('lit la configuration', () => {
  expect(getConfig(env)).toEqual({
    host: '127.0.0.1',
    port: 3000,
    databaseUrl: 'postgresql://localhost/test',
    proxySecret: 'x'.repeat(32),
    version: 'development',
  })
})

test.each(['PORT', 'DATABASE_URL', 'PROXY_SECRET'])('refuse de démarrer sans %s', (name) => {
  expect(() => getConfig({ ...env, [name]: undefined })).toThrow(name)
})

test('refuse une adresse de base incorrecte sans révéler le mot de passe', () => {
  // Un « # » non encodé coupe l'adresse au milieu du mot de passe.
  const env = { DATABASE_URL: 'postgresql://user:secret#word@localhost:5432/test' }
  expect(() => getDatabaseUrl(env)).toThrow(
    // Ni l'adresse, ni l'erreur d'origine qui la contient.
    expect.toSatisfy((error) => /DATABASE_URL/.test(inspect(error)) && !/secret/.test(inspect(error))),
  )
})

test.each(['abc', '0', '70000', '30.5'])('refuse le port « %s »', (port) => {
  expect(() => getConfig({ ...env, PORT: port })).toThrow('PORT')
})

test('AUT-11 : refuse un secret trop court', () => {
  expect(() => getConfig({ ...env, PROXY_SECRET: 'x'.repeat(31) })).toThrow('PROXY_SECRET')
})

test('donne la version déployée par Render', () => {
  expect(getConfig({ ...env, RENDER_GIT_COMMIT: 'abc123' }).version).toBe('abc123')
})
