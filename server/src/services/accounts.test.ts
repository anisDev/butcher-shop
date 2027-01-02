import bcrypt from 'bcrypt'
import { Client } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, inject, test, vi } from 'vitest'
import { clearDatabase } from '../../test/database.ts'
import { createDb } from '../db/client.ts'
import { createSessionRepository } from '../repositories/sessions.ts'
import { createUserRepository } from '../repositories/users.ts'
import { createAccountService, getVisitorKey, type AccountService } from './accounts.ts'

const url = inject('databaseUrl')
const client = new Client({ connectionString: url })
const db = createDb(url)

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
const ip = '203.0.113.7'
const password = 'une phrase de passe'
const camille = { email: 'camille@exemple.invalid', password, fullName: 'Camille Martin', phone: '01 99 00 12 34' }

let time: number
let accounts: AccountService

beforeAll(() => client.connect())
afterAll(async () => {
  await client.end()
  await db.close()
})
beforeEach(async () => {
  await clearDatabase(client)
  time = Date.now()
  accounts = createAccountService({
    users: createUserRepository(db),
    sessions: createSessionRepository(db),
    now: () => time,
  })
})

const login = (input: object = {}, from = ip) => accounts.login({ email: camille.email, password, ...input }, from)
const wrong = { password: 'un mauvais mot de passe' }

describe('inscription', () => {
  test('USR-6, USR-10 : crée un client connecté, même si la demande contient un rôle', async () => {
    const { user, token } = await accounts.register({ ...camille, role: 'admin', id: 99 }, ip)
    expect(user).toEqual({
      id: 1,
      email: camille.email,
      fullName: 'Camille Martin',
      phone: '+33199001234',
      role: 'client',
    })
    expect(await accounts.findUser(token)).toEqual(user)
  })

  test('USR-8 : refuse une adresse déjà utilisée, même avec d’autres majuscules', async () => {
    await accounts.register(camille, ip)
    await expect(accounts.register({ ...camille, email: ' Camille@Exemple.INVALID ' }, ip)).rejects.toMatchObject({
      code: 'email_taken',
      fields: { email: expect.any(String) },
    })
  })

  test('USR-8 : deux inscriptions simultanées ne créent qu’un compte', async () => {
    const results = await Promise.allSettled([accounts.register(camille, ip), accounts.register(camille, ip)])
    expect(results.map(({ status }) => status).toSorted()).toEqual(['fulfilled', 'rejected'])
  })

  test.each([
    ['11 caractères', 'a'.repeat(11)],
    ['11 emojis, qui comptent double en JavaScript', '🥩'.repeat(11)],
    ['73 octets en 37 caractères', 'é'.repeat(36) + 'a'],
  ])('AUT-5 : refuse un mot de passe de %s', async (_, value) => {
    await expect(accounts.register({ ...camille, password: value }, ip)).rejects.toMatchObject({
      code: 'invalid_input',
      fields: { password: expect.any(String) },
    })
  })

  test.each([
    ['12 caractères', 'a'.repeat(12)],
    ['72 octets', 'é'.repeat(36)],
  ])('AUT-5 : accepte un mot de passe de %s', async (_, value) => {
    await expect(accounts.register({ ...camille, password: value }, ip)).resolves.toBeDefined()
  })

  test.each([
    ['06 12 34 56 78', '+33612345678'],
    ['0033612345678', '+33612345678'],
    ['+32 470 12 34 56', '+32470123456'],
  ])('USR-10 : enregistre le téléphone %s au format international', async (phone, expected) => {
    expect((await accounts.register({ ...camille, phone }, ip)).user.phone).toBe(expected)
  })

  test('donne un message pour chaque champ incorrect', async () => {
    const input = { email: 'camille', password: 42, fullName: '  ', phone: '12' }
    await expect(accounts.register(input, ip)).rejects.toMatchObject({
      code: 'invalid_input',
      fields: {
        email: 'Cette adresse e-mail est incorrecte.',
        password: 'Indiquez votre mot de passe.',
        fullName: 'Indiquez votre nom.',
        phone: 'Ce numéro de téléphone est incorrect.',
      },
    })
  })

  test.each([null, 'texte', [], 12])('refuse un contenu inattendu : %j', async (input) => {
    await expect(accounts.register(input, ip)).rejects.toMatchObject({ code: 'invalid_input' })
  })

  test('AUT-10 : refuse la sixième inscription en une heure depuis la même adresse IP', async () => {
    for (let index = 0; index < 5; index++) await accounts.register({ ...camille, email: `c${index}@exemple.invalid` }, ip)
    await expect(accounts.register(camille, ip)).rejects.toMatchObject({ code: 'too_many_attempts' })
    await expect(accounts.register(camille, '203.0.113.8')).resolves.toBeDefined()
    time += 60 * MINUTE
    await expect(accounts.register({ ...camille, email: 'd@exemple.invalid' }, ip)).resolves.toBeDefined()
  })
})

describe('connexion', () => {
  beforeEach(async () => {
    await accounts.register(camille, ip)
  })

  test('USR-1, USR-2 : connecte avec le rôle, sans révéler l’empreinte', async () => {
    const { user } = await login({ email: 'CAMILLE@exemple.invalid' })
    expect(user).toMatchObject({ role: 'client' })
    expect(user).not.toHaveProperty('passwordHash')
  })

  test('AUT-9 : une adresse inconnue et un mauvais mot de passe donnent la même erreur', async () => {
    const [unknown, mistake] = await Promise.all(
      [{ email: 'inconnu@exemple.invalid' }, wrong].map((input) => login(input).catch((error) => error)),
    )
    expect(mistake.code).toBe('invalid_credentials')
    expect({ ...unknown, message: unknown.message }).toEqual({ ...mistake, message: mistake.message })
  })

  test('AUT-9 : une adresse inconnue demande le même calcul, donc le même temps', async () => {
    const compare = vi.spyOn(bcrypt, 'compare')
    await login({ email: 'inconnu@exemple.invalid' }).catch(() => {})
    expect(compare).toHaveBeenCalledExactlyOnceWith(password, expect.stringMatching(/^\$2b\$10\$.{53}$/))
    compare.mockRestore()
  })

  test('AUT-5 : un mot de passe plus long que 72 octets ne passe pas grâce à son début', async () => {
    const long = 'a'.repeat(72)
    await accounts.register({ ...camille, email: 'long@exemple.invalid', password: long }, ip)
    await expect(login({ email: 'long@exemple.invalid', password: long })).resolves.toBeDefined()
    await expect(login({ email: 'long@exemple.invalid', password: `${long}b` })).rejects.toMatchObject({
      code: 'invalid_credentials',
    })
  })

  test('accepte un accent codé de deux façons', async () => {
    await accounts.register({ ...camille, email: 'e@exemple.invalid', password: 'une entrecôte grillée'.normalize('NFD') }, ip)
    await expect(
      login({ email: 'e@exemple.invalid', password: 'une entrecôte grillée'.normalize('NFC') }),
    ).resolves.toBeDefined()
  })

  test('le compte d’exemple, sans empreinte valide, ne peut pas se connecter', async () => {
    await client.query(`INSERT INTO users (email, password_hash, full_name) VALUES ('a@exemple.invalid', '!', 'A')`)
    await expect(login({ email: 'a@exemple.invalid', password: '!' })).rejects.toMatchObject({ code: 'invalid_credentials' })
  })

  test('AUT-10 : refuse le sixième essai pour une adresse e-mail, même avec le bon mot de passe', async () => {
    for (let index = 0; index < 5; index++) {
      await expect(login(wrong, `203.0.113.${index}`)).rejects.toMatchObject({ code: 'invalid_credentials' })
    }
    await expect(login({}, '203.0.113.9')).rejects.toMatchObject({ code: 'too_many_attempts' })
    time += 15 * MINUTE
    await expect(login()).resolves.toBeDefined()
  })

  test('AUT-10 : refuse le sixième essai depuis une adresse IP, même pour une autre adresse e-mail', async () => {
    for (let index = 0; index < 5; index++) await login({ email: `c${index}@exemple.invalid` }).catch(() => {})
    await expect(login()).rejects.toMatchObject({ code: 'too_many_attempts' })
    await expect(login({}, '203.0.113.9')).resolves.toBeDefined()
  })

  test('AUT-10 : des essais simultanés ne passent pas la limite', async () => {
    const errors = await Promise.all(Array.from({ length: 8 }, () => login(wrong).catch((error) => error.code)))
    expect(errors.filter((code) => code === 'invalid_credentials')).toHaveLength(5)
  })

  test('AUT-10 : une connexion réussie ne compte pas comme un échec', async () => {
    for (let index = 0; index < 5; index++) await login()
    await expect(login()).resolves.toBeDefined()
  })

  test('AUT-10 : sans adresse IP, les visiteurs ne se bloquent pas entre eux', async () => {
    for (let index = 0; index < 5; index++) await login({ email: `c${index}@exemple.invalid` }, '').catch(() => {})
    await expect(login({}, '')).resolves.toBeDefined()
  })
})

describe('session', () => {
  test('AUT-6 : refuse une session de plus de 7 jours, puis la supprime à la connexion suivante', async () => {
    const { token } = await accounts.register(camille, ip)
    time += 7 * DAY - 1
    expect(await accounts.findUser(token)).not.toBeNull()
    time += 1
    expect(await accounts.findUser(token)).toBeNull()
    await login()
    expect((await client.query('SELECT id FROM sessions')).rows).toHaveLength(1)
  })

  test('AUT-6 : la déconnexion ferme seulement cette session', async () => {
    const { token } = await accounts.register(camille, ip)
    const other = await login()
    await accounts.logout(token)
    expect(await accounts.findUser(token)).toBeNull()
    expect(await accounts.findUser(other.token)).not.toBeNull()
  })

  test('AUT-2, AUT-4, AUT-7 : la base ne contient ni mot de passe ni jeton lisible', async () => {
    const { token } = await accounts.register(camille, ip)
    const { rows } = await client.query('SELECT * FROM users JOIN sessions ON user_id = users.id')
    expect(rows[0].password_hash).toMatch(/^\$2b\$1\d\$/)
    expect(rows[0].token_hash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(rows)).not.toContain(password)
    expect(JSON.stringify(rows)).not.toContain(token)
  })
})

describe('USR-7 : administrateur', () => {
  const admin = { email: 'Chef@exemple.invalid', password, fullName: 'Chef' }

  test('crée un administrateur sans téléphone, qui se connecte au même endroit', async () => {
    await accounts.createAdmin(admin)
    expect((await login({ email: admin.email })).user).toMatchObject({ role: 'admin', phone: null })
  })

  test('ne transforme pas un client en administrateur', async () => {
    await accounts.register(camille, ip)
    await expect(accounts.createAdmin({ ...admin, email: camille.email })).rejects.toMatchObject({ code: 'email_taken' })
    expect((await login()).user.role).toBe('client')
  })

  test('applique les mêmes règles de mot de passe', async () => {
    await expect(accounts.createAdmin({ ...admin, password: 'court' })).rejects.toMatchObject({ code: 'invalid_input' })
  })
})

test.each([
  ['203.0.113.7', '203.0.113.7'],
  ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2'],
  ['2001:db8:1:2::9', '2001:db8:1:2'],
  ['2001:db8::1', '2001:db8:0:0'],
  ['::1', '0:0:0:0'],
  ['::ffff:203.0.113.7', '::ffff:203.0.113.7'],
])('AUT-10 : reconnaît le visiteur %s', (address, expected) => {
  expect(getVisitorKey(address)).toBe(expected)
})
