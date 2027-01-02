import type { RouteObject } from 'react-router'
import { getCatalog } from './api/catalog'
import { CatalogLoading } from './routes/catalog/CatalogLoading'
import { CatalogPage } from './routes/catalog/CatalogPage'
import { ErrorPage } from './routes/ErrorPage'
import { Layout } from './routes/Layout'
import { NotFoundPage } from './routes/NotFoundPage'

export const routes: RouteObject[] = [
  {
    Component: Layout,
    // Dernier recours, si la mise en page elle-même échoue.
    ErrorBoundary: ErrorPage,
    children: [
      {
        // L'erreur d'une page garde l'en-tête du site.
        ErrorBoundary: ErrorPage,
        children: [
          {
            index: true,
            loader: ({ request }) => getCatalog(request.signal),
            // Changer de filtre ne change pas le catalogue : inutile de le relire.
            shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
              currentUrl.search === nextUrl.search && defaultShouldRevalidate,
            HydrateFallback: CatalogLoading,
            Component: CatalogPage,
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]
