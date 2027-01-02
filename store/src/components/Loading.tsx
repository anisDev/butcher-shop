import { useEffect, useState } from 'react'

/** server dort après 15 minutes sans visite (DT-27) : au-delà de ce délai, c'est sans doute le cas. */
const SLOW_AFTER_MS = 3_000

export function Loading() {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <p className="message" role="status">
      {isSlow ? 'Le serveur démarre, cela peut prendre une minute.' : 'Chargement…'}
    </p>
  )
}
