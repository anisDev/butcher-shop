type Env = {
  /** Adresse publique de server, sans chemin. */
  SERVER_URL: string
  /** Prouve à server que la requête vient de ce site (AUT-11). */
  PROXY_SECRET: string
}

// server s'arrête sans visite et met environ une minute à redémarrer : ne pas bloquer la page aussi longtemps.
const TIMEOUT_MS = 20_000

const serverStarting = () =>
  Response.json(
    { error: { code: 'server_starting', message: 'Le service démarre. Réessayez dans une minute.' } },
    { status: 503 },
  )

/** Relaie /api/… vers server (DT-28). Les autres adresses sont servies par les fichiers statiques. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const { pathname, search } = new URL(request.url)
      // Coller le chemin à l'origine : new URL('//autre-site', base) enverrait le secret ailleurs.
      const target = new URL(env.SERVER_URL).origin + pathname.slice('/api'.length) + search

      const headers = new Headers(request.headers)
      headers.set('X-Proxy-Secret', env.PROXY_SECRET)
      // Cloudflare donne la vraie adresse du visiteur. Celle qu'il enverrait lui-même est remplacée.
      headers.set('X-Client-IP', request.headers.get('CF-Connecting-IP') ?? '')
      // server la compare à l'en-tête Origin, pour refuser les demandes d'un autre site (AUT-12).
      headers.set('X-Site-Origin', new URL(request.url).origin)

      const response = await fetch(
        new Request(new Request(target, request), {
          headers,
          redirect: 'manual',
          signal: AbortSignal.timeout(TIMEOUT_MS),
        }),
      )

      // server répond toujours en JSON. Le reste vient de l'hébergeur, comme sa page d'attente.
      const isJson = response.headers.get('Content-Type')?.startsWith('application/json')
      return isJson || response.status === 204 ? response : serverStarting()
    } catch (error) {
      console.error('server ne répond pas :', error)
      return serverStarting()
    }
  },
}
