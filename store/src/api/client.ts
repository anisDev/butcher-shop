/** Délai entre deux essais pendant que server démarre. */
const RETRY_DELAY_MS = 3_000
/** Render met environ une minute à relancer server (DT-27). */
const RETRY_DURATION_MS = 90_000
/** Le Worker répond toujours en 20 secondes : au-delà, c'est la connexion du visiteur. */
const REQUEST_TIMEOUT_MS = 30_000

/** Erreur à afficher telle quelle. `code` est stable, voir docs/technique/api.md. */
export class ApiError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function readError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => null)
  const { code, message } = body?.error ?? {}
  return typeof code === 'string' && typeof message === 'string'
    ? new ApiError(code, message)
    : new ApiError('unexpected_response', 'Le service a répondu de façon inattendue. Réessayez.')
}

async function getOnce<T>(path: string, signal: AbortSignal): Promise<T> {
  try {
    const response = await fetch(`/api${path}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
    })
    if (!response.ok) throw await readError(response)
    return await response.json()
  } catch (error) {
    // Le visiteur a changé de page : ce n'est pas une panne.
    signal.throwIfAborted()
    if (error instanceof ApiError) throw error
    throw new ApiError('network_error', 'Connexion impossible. Vérifiez votre accès à Internet, puis réessayez.')
  }
}

/** Lit une adresse de server, en réessayant tant qu'il démarre. */
export async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const lastRetryAt = Date.now() + RETRY_DURATION_MS

  while (true) {
    try {
      return await getOnce<T>(path, signal)
    } catch (error) {
      const isStarting = error instanceof ApiError && error.code === 'server_starting'
      if (!isStarting || Date.now() + RETRY_DELAY_MS > lastRetryAt) throw error
    }
    await wait(RETRY_DELAY_MS)
    signal.throwIfAborted()
  }
}
