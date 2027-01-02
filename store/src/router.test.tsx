import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import type { Catalog } from './api/catalog'
import { CartProvider } from './components/CartProvider'
import { routes } from './router'
import { catalog } from './test/catalog'

const serverError = () =>
  Response.json({ error: { code: 'internal_error', message: 'Le service a un problème.' } }, { status: 500 })

let fetchMock: Mock<typeof fetch>

beforeEach(() => {
  fetchMock = vi.spyOn(globalThis, 'fetch')
  answerWith(catalog)
})

const answerWith = (value: Catalog) => fetchMock.mockImplementation(async () => Response.json(value))

function open(address = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [address] })
  return render(
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>,
  )
}

/** La fiche d'une viande. */
const card = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('li')!)
const cart = () => within(screen.getByRole('region', { name: 'Votre commande' }))
const meats = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

describe('catalogue', () => {
  test('VIS-5 : indique que la boucherie est fictive, même pendant le chargement', () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    open()
    expect(screen.getByText(/Boucherie fictive/)).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Chargement…')
  })

  test('prévient quand server met du temps à répondre', () => {
    vi.useFakeTimers()
    fetchMock.mockReturnValue(new Promise(() => {}))
    open()
    act(() => vi.advanceTimersByTime(3_000))
    expect(screen.getByRole('status').textContent).toMatch(/Le serveur démarre/)
  })

  test('CAT-9 : une viande épuisée est visible, mais ne peut pas être ajoutée', async () => {
    open()
    const chicken = await card('Filet de poulet')
    expect(chicken.getByText('Épuisé')).toBeTruthy()
    expect(chicken.queryByRole('button')).toBeNull()
  })

  test('CAT-10 : le stock bas est affiché et limite le poids', async () => {
    const user = userEvent.setup()
    open()
    const steak = await card('Steak haché')
    expect(steak.getByText('Il reste 1 kg')).toBeTruthy()
    await user.click(steak.getByRole('button', { name: /^Ajouter 500 g/ }))
    for (let i = 0; i < 4; i++) await user.click(steak.getByRole('button', { name: /^Ajouter 250 g/ }))
    expect(steak.getByRole('status').textContent).toBe('1 kg')
    expect(steak.getByRole('button', { name: /^Ajouter/ }).getAttribute('aria-disabled')).toBe('true')
  })

  test('CAT-2 : chaque variante a son prix, son stock et sa ligne dans le panier', async () => {
    const user = userEvent.setup()
    open()
    const steak = await card('Entrecôte')
    expect(steak.getByText(/32,90/)).toBeTruthy()
    await user.click(steak.getByRole('button', { name: 'Ajouter 500 g : Entrecôte (Sans os)' }))
    await user.selectOptions(steak.getByRole('combobox', { name: 'Choix : Entrecôte' }), 'Avec os (épuisé)')
    expect(steak.getByText(/29,90/)).toBeTruthy()
    expect(steak.queryByRole('button')).toBeNull()
    expect(cart().getByText('Entrecôte (Sans os)')).toBeTruthy()
  })

  test('cache le choix quand il n\'y a que « Standard »', async () => {
    open()
    const steak = await card('Steak haché')
    expect(steak.queryByRole('combobox')).toBeNull()
    expect(steak.queryByText('Standard')).toBeNull()
  })

  test('filtre par catégorie sans relire le catalogue', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: 'Volaille' }))
    expect(meats()).toEqual(['Filet de poulet'])
    expect(screen.getByRole('link', { name: 'Volaille' }).getAttribute('aria-current')).toBe('page')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test.each(['Tout', 'Butcher Shop'])('« %s » garde le catalogue affiché si server ne répond plus', async (name) => {
    const user = userEvent.setup()
    open()
    await card('Steak haché')
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await user.click(screen.getByRole('link', { name }))
    expect(screen.getByRole('heading', { name: 'Steak haché' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test("garde le filtre de l'adresse, et ignore une catégorie inconnue", async () => {
    open('/?categorie=2')
    await screen.findByRole('heading', { name: 'Filet de poulet' })
    expect(meats()).toHaveLength(1)
    open('/?categorie=99')
    expect((await screen.findAllByRole('heading', { name: 'Steak haché' }))).toHaveLength(1)
  })

  test('un catalogue vide le dit et permet de réessayer', async () => {
    const user = userEvent.setup()
    answerWith({ categories: [] })
    open()
    await screen.findByText(/Aucune viande/)
    answerWith(catalog)
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Steak haché' })).toBeTruthy()
  })
})

describe('panier', () => {
  const save = (items: unknown) => localStorage.setItem('butcher-shop:cart', JSON.stringify(items))

  test('CMD-3 : affiche le prix de chaque ligne et le total', async () => {
    const user = userEvent.setup()
    open()
    await user.click((await card('Steak haché')).getByRole('button', { name: /^Ajouter/ }))
    await user.click((await card('Entrecôte')).getByRole('button', { name: /^Ajouter/ }))
    expect(cart().getByText(/^7,95/)).toBeTruthy()
    expect(cart().getByText(/^24,40/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Panier (2)' })).toBeTruthy()
  })

  test('survit au rechargement, avec le prix actuel du catalogue', async () => {
    const user = userEvent.setup()
    const { unmount } = open()
    await user.click((await card('Steak haché')).getByRole('button', { name: /^Ajouter/ }))
    unmount()
    const updated = structuredClone(catalog)
    updated.categories[0].products[1].variants[0].pricePerKgCents = 2000
    answerWith(updated)
    open()
    expect((await screen.findAllByText(/^10,00/)).length).toBeGreaterThan(0)
  })

  test('une viande épuisée ou retirée ne compte pas et bloque la commande', async () => {
    const user = userEvent.setup()
    save([{ variantId: 20, grams: 500 }, { variantId: 30, grams: 500 }, { variantId: 99, grams: 500 }])
    open()
    await screen.findByText('Cette viande est épuisée.')
    expect(cart().getByText("Cette viande n'est plus vendue.")).toBeTruthy()
    expect(cart().getAllByText(/^7,95/)).toHaveLength(2)
    await user.click(cart().getByRole('button', { name: 'Commander' }))
    expect(cart().getAllByRole('listitem')).toHaveLength(3)

    await user.click(cart().getByRole('button', { name: 'Retirer Filet de poulet de la commande' }))
    await user.click(cart().getByRole('button', { name: /^Retirer Viande retirée/ }))
    await user.click(cart().getByRole('button', { name: 'Commander' }))
    expect(cart().getByRole('status').textContent).toMatch(/Commande simulée/)
  })

  test('propose le poids restant quand le stock a baissé', async () => {
    const user = userEvent.setup()
    save([{ variantId: 20, grams: 3000 }])
    open()
    await screen.findByText('Il ne reste que 1 kg.')
    await user.click(cart().getByRole('button', { name: 'Prendre 1 kg : Steak haché' }))
    expect(cart().getAllByText(/^15,90/)).toHaveLength(2)
  })

  test('le clavier reste en place après un ajout et un retrait', async () => {
    const user = userEvent.setup()
    open()
    const steak = await card('Steak haché')
    steak.getByRole('button').focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(steak.getByRole('button', { name: /^Ajouter 250 g/ }))
    await user.click(steak.getByRole('button', { name: /^Retirer/ }))
    await user.click(steak.getByRole('button', { name: /^Retirer/ }))
    expect(document.activeElement).toBe(steak.getByRole('button', { name: /^Ajouter 500 g/ }))
  })

  test('suit les changements faits dans un autre onglet', async () => {
    open()
    await card('Steak haché')
    save([{ variantId: 20, grams: 500 }])
    const write = vi.spyOn(Storage.prototype, 'setItem')
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'butcher-shop:cart' })))
    expect(screen.getByRole('link', { name: 'Panier (1)' })).toBeTruthy()
    // Le réécrire pourrait effacer un changement plus récent de l'autre onglet.
    expect(write).not.toHaveBeenCalled()
  })

  test('relit le panier quand le bouton retour rétablit la page', async () => {
    open()
    await card('Steak haché')
    save([{ variantId: 20, grams: 500 }])
    act(() => void window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
    expect(screen.getByRole('link', { name: 'Panier (1)' })).toBeTruthy()
  })
})

describe('erreurs', () => {
  test('affiche le message de server et permet de réessayer', async () => {
    const user = userEvent.setup()
    fetchMock.mockImplementation(async () => serverError())
    open()
    expect(await screen.findByText('Le service a un problème.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Butcher Shop' })).toBeTruthy()
    answerWith(catalog)
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Steak haché' })).toBeTruthy()
  })

  test("le lien « Panier » ne cache pas l'erreur", async () => {
    const user = userEvent.setup()
    fetchMock.mockImplementation(async () => serverError())
    open()
    await screen.findByText('Le service a un problème.')
    await user.click(screen.getByRole('link', { name: 'Panier (0)' }))
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeTruthy()
  })

  test('une adresse inconnue propose de revenir au catalogue', async () => {
    const user = userEvent.setup()
    open('/une/page')
    await user.click(await screen.findByRole('link', { name: 'Voir nos viandes' }))
    expect(await screen.findByRole('heading', { name: 'Steak haché' })).toBeTruthy()
  })

  test('affiche le chargement en quittant une page introuvable', async () => {
    const user = userEvent.setup()
    fetchMock.mockReturnValue(new Promise(() => {}))
    open('/une/page')
    await user.click(await screen.findByRole('link', { name: 'Voir nos viandes' }))
    expect(screen.getByRole('status').textContent).toBe('Chargement…')
  })
})
