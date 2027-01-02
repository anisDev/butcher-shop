import { Link } from 'react-router'
import type { Category } from '../../api/catalog'

type Props = {
  categories: Category[]
  /** Absent quand toutes les catégories sont affichées. */
  selectedId: number | undefined
}

export function CategoryFilter({ categories, selectedId }: Props) {
  const filters = [
    { id: undefined, name: 'Tout', to: '/' },
    ...categories.map(({ id, name }) => ({ id, name, to: `/?categorie=${id}` })),
  ]

  return (
    <nav className="filters" aria-label="Filtrer par type de viande">
      {filters.map(({ id, name, to }) => (
        <Link
          key={to}
          to={to}
          preventScrollReset
          // Cliquer sur le filtre actif ne doit pas relire le catalogue.
          defaultShouldRevalidate={false}
          aria-current={id === selectedId ? 'page' : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
