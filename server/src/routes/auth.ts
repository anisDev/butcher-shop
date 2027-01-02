import { Hono, type Context } from 'hono'
import type { AccountService, User } from '../services/accounts.ts'
import { BusinessError } from '../services/errors.ts'
import { readJson } from './body.ts'
import { clearSessionToken, getSessionToken, requireUser, setSessionToken } from './session.ts'

/** L'adresse donnée par Cloudflare, transmise par le Worker du site. */
const getClientIp = (c: Context) => c.req.header('X-Client-IP') ?? ''

const toJson = ({ email, fullName, phone, role }: User) => ({ user: { email, fullName, phone, role } })

export function authRoutes(accounts: AccountService) {
  return new Hono()
    .use(async (c, next) => {
      await next()
      // Ces réponses sont personnelles : aucun cache ne doit les garder.
      c.header('Cache-Control', 'no-store')
    })
    .post('/register', async (c) => {
      if (await accounts.findUser(getSessionToken(c))) {
        throw new BusinessError('already_authenticated', 'Déconnectez-vous pour créer un autre compte.')
      }
      const { user, token } = await accounts.register(await readJson(c), getClientIp(c))
      setSessionToken(c, token)
      return c.json(toJson(user), 201)
    })
    .post('/login', async (c) => {
      const { user, token } = await accounts.login(await readJson(c), getClientIp(c))
      // Ce navigateur change de session : l'ancienne ne doit pas rester valable.
      const previousToken = getSessionToken(c)
      if (previousToken) await accounts.logout(previousToken)
      setSessionToken(c, token)
      return c.json(toJson(user))
    })
    .post('/logout', async (c) => {
      const token = getSessionToken(c)
      if (token) await accounts.logout(token)
      clearSessionToken(c)
      return c.body(null, 204)
    })
    .get('/me', requireUser(accounts), (c) => c.json(toJson(c.get('user'))))
}
