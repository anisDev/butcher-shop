import { expect, test } from 'vitest'
import { getConfig } from './config.ts'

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

test.each(['abc', '0', '70000', '30.5'])('refuse le port « %s »', (port) => {
  expect(() => getConfig({ ...env, PORT: port })).toThrow('PORT')
})

test.each(['*', 'localhost:5173', 'http://localhost:5173/', 'http://localhost:5173,'])(
  'AUT-11 : refuse les origines « %s »',
  (origins) => {
    expect(() => getConfig({ ...env, ALLOWED_ORIGINS: origins })).toThrow('ALLOWED_ORIGINS')
  },
)
