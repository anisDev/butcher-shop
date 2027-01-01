import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="message">
      <title>Page introuvable - Butcher Shop</title>
      <h1>Page introuvable</h1>
      <p>Cette adresse n'existe pas ou n'existe plus.</p>
      <Link to="/">Voir nos viandes</Link>
    </section>
  )
}
