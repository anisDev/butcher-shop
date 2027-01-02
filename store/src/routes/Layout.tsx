import { Link, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { Loading } from '../components/Loading'
import { useCart } from '../hooks/useCart'

/** Ce que toutes les pages ont en commun. */
export function Layout() {
  const { items } = useCart()
  const location = useLocation()
  const navigation = useNavigation()
  const isChangingPage =
    navigation.location !== undefined && navigation.location.pathname !== location.pathname
  // Depuis le catalogue, aller au panier garde le filtre.
  const search = location.pathname === '/' ? location.search : ''

  return (
    <>
      <p className="notice">Boucherie fictive : ce site est une démonstration, aucune viande n'est vendue.</p>
      <div className="awning" aria-hidden="true" />
      <header className="site-header">
        <Link className="brand" to="/" defaultShouldRevalidate={false}>
          Butcher Shop
        </Link>
        <Link to={{ pathname: '/', search, hash: '#panier' }}>Panier ({items.length})</Link>
      </header>

      <main>{isChangingPage ? <Loading /> : <Outlet />}</main>

      <footer>Projet personnel. Les produits et les prix sont fictifs.</footer>
      <ScrollRestoration />
    </>
  )
}
