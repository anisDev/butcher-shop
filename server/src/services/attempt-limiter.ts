/**
 * Limite le nombre d'essais par clé sur une durée glissante (AUT-10).
 * Le compte est en mémoire : il n'y a qu'un seul server, et un redémarrage le remet à zéro.
 */
export function createAttemptLimiter(maxAttempts: number, windowMs: number, now: () => number = Date.now) {
  // Les clés sont dans l'ordre de leur dernier essai : les plus anciennes sont au début.
  const attempts = new Map<string, number[]>()

  const removeExpired = () => {
    for (const [key, times] of attempts) {
      if (times.at(-1)! > now() - windowMs) break
      attempts.delete(key)
    }
  }

  const save = (key: string, times: number[]) => {
    attempts.delete(key)
    if (times.length > 0) attempts.set(key, times)
  }

  return {
    /**
     * Compte un essai avant de le traiter : des essais simultanés ne passent donc pas la limite.
     * Renvoie une fonction qui l'annule, ou null si la limite est atteinte.
     */
    take(key: string): (() => void) | null {
      removeExpired()
      const time = now()
      const recent = (attempts.get(key) ?? []).filter((value) => value > time - windowMs)
      if (recent.length >= maxAttempts) return null
      save(key, [...recent, time])

      return () => {
        const times = attempts.get(key) ?? []
        const index = times.indexOf(time)
        // Modifier la liste sur place garde l'ordre des clés.
        if (index !== -1) times.splice(index, 1)
        if (times.length === 0) attempts.delete(key)
      }
    },
    size: () => attempts.size,
  }
}

export type AttemptLimiter = ReturnType<typeof createAttemptLimiter>
