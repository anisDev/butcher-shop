import { inspect } from 'node:util'
import { expect, test } from 'vitest'
import { getConfig, getDatabaseUrl } from './config.ts'

const env = {
  PORT: '3000',
  DATABASE_URL: 'postgresql://localhost/test',
  ALLOWED_ORIGINS: 'http://localhost:5173, http://localhost:5174',
}

test('lit la configuration', () => {
  expect(getConfig(env)).toEqual({
    host: '127.0.0.1',
    port: 3000,
    databaseUrl: 'postgresql://localhost/test',
    allowedOrigins: ['http://localhost:5173', 'http://localhost:5174'],
  })
})

test.each(['PORT', 'DATABASE_URL', 'ALLOWED_ORIGINS'])('refuse de démarrer sans %s', (name) => {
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

test.each(['*', 'localhost:5173', 'http://localhost:5173/', 'http://localhost:5173,'])(
  'AUT-11 : refuse les origines « %s »',
  (origins) => {
    expect(() => getConfig({ ...env, ALLOWED_ORIGINS: origins })).toThrow('ALLOWED_ORIGINS')
  },
)
