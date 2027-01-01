import { useEffect, useRef, useState } from 'react'
import { useLoaderData, useLocation, useRevalidator, useSearchParams } from 'react-router'
import type { Catalog } from '../../api/catalog'
import { useCart } from '../../hooks/useCart'
import { toCartLines } from '../../lib/cart'
import { Cart } from './Cart'
import { CatalogIntro } from './CatalogIntro'
import { CategoryFilter } from './CategoryFilter'
import { ProductCard } from './ProductCard'

export function CatalogPage() {
  const catalog = useLoaderData<Catalog>()
  const { categories } = catalog
  const { items, setWeight, clear } = useCart()
  const [confirmed, setConfirmed] = useState(false)
  const [searchParams] = useSearchParams()
  const { revalidate, state } = useRevalidator()
  const { hash, key } = useLocation()
  const cartRef = useRef<HTMLElement>(null)

  // Une catégorie inconnue ou disparue affiche tout le catalogue.
  const selected = categories.find(({ id }) => String(id) === searchParams.get('categorie'))
  const products = (selected ? [selected] : categories).flatMap((category) => category.products)
  const gramsOf = (variantId: number) => items.find((item) => item.variantId === variantId)?.grams ?? 0

  // Le lien « Panier » déplace aussi le clavier. `key` change à chaque clic.
  useEffect(() => {
    if (hash === '#panier') cartRef.current?.focus()
  }, [hash, key])

  const changeWeight = (variantId: number, grams: number) => {
    setConfirmed(false)
    setWeight(variantId, grams)
  }

  // Le bouton utilisé disparaît avec sa ligne : sans cela, le clavier repartirait du haut de la page.
  const remove = (variantId: number) => {
    changeWeight(variantId, 0)
    cartRef.current?.focus()
  }

  const confirm = () => {
    clear()
    setConfirmed(true)
    cartRef.current?.focus()
  }

  return (
    <>
      <CatalogIntro />
      <div className="layout">
        <section aria-labelledby="products-title">
          <h2 id="products-title">Nos viandes</h2>
          {categories.length === 0 ? (
            <div className="message">
              <p>Aucune viande n'est proposée pour le moment.</p>
              <button
                type="button"
                className="primary"
                aria-disabled={state === 'loading'}
                onClick={() => void revalidate()}
              >
                Réessayer
              </button>
            </div>
          ) : (
            <>
              <CategoryFilter categories={categories} selectedId={selected?.id} />
              <ul className="products">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    gramsOf={gramsOf}
                    onChange={changeWeight}
                  />
                ))}
              </ul>
            </>
          )}
        </section>

        <Cart
          ref={cartRef}
          lines={toCartLines(items, catalog)}
          confirmed={confirmed}
          onChange={changeWeight}
          onRemove={remove}
          onConfirm={confirm}
        />
      </div>
    </>
  )
}
