import { Loading } from '../../components/Loading'
import { CatalogIntro } from './CatalogIntro'

/** Affiché pendant le premier chargement du catalogue. */
export function CatalogLoading() {
  return (
    <>
      <CatalogIntro />
      <Loading />
    </>
  )
}
