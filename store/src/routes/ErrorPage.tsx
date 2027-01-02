import { useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../api/client'
import { Loading } from '../components/Loading'

/** Remplace une page qui n'a pas pu se charger ou s'afficher. */
export function ErrorPage() {
  const error = useRouteError()
  const { revalidate, state } = useRevalidator()

  if (state === 'loading') return <Loading />

  return (
    <section className="message" role="alert">
      <title>Problème - Butcher Shop</title>
      <h1>Un problème est survenu</h1>
      <p>{error instanceof ApiError ? error.message : "La page n'a pas pu s'afficher."}</p>
      <button type="button" className="primary" onClick={() => void revalidate()}>
        Réessayer
      </button>
    </section>
  )
}
