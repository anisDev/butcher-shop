import { describe, expect, test } from 'vitest'
import { catalog } from '../test/catalog'
import { parseCart, setItemWeight, toCartLines } from './cart'

describe('toCartLines', () => {
  test('CMD-3 : 500 g à 15,90 € le kilo coûtent 7,95 €', () => {
    expect(toCartLines([{ variantId: 20, grams: 500 }], catalog)).toEqual([
      { variantId: 20, grams: 500, name: 'Steak haché', problem: null, priceCents: 795 },
    ])
  })

  test('nomme la variante quand elle a un nom utile', () => {
    expect(toCartLines([{ variantId: 11, grams: 250 }], catalog)[0].name).toBe('Entrecôte (Sans os)')
  })

  test('signale une viande retirée, épuisée ou en quantité insuffisante', () => {
    const lines = toCartLines(
      [
        { variantId: 99, grams: 500 },
        { variantId: 30, grams: 500 },
        { variantId: 20, grams: 1250 },
      ],
      catalog,
    )
    expect(lines).toMatchObject([
      { problem: 'removed' },
      { problem: 'out' },
      { problem: 'tooHeavy', maxGrams: 1000 },
    ])
  })
})

test('setItemWeight ajoute, modifie et retire une seule ligne par variante', () => {
  const added = setItemWeight([{ variantId: 1, grams: 500 }], 2, 250)
  expect(added).toEqual([{ variantId: 1, grams: 500 }, { variantId: 2, grams: 250 }])
  expect(setItemWeight(added, 1, 750)).toEqual([{ variantId: 1, grams: 750 }, { variantId: 2, grams: 250 }])
  expect(setItemWeight(added, 1, 0)).toEqual([{ variantId: 2, grams: 250 }])
})

describe('parseCart', () => {
  test('relit un panier enregistré', () => {
    expect(parseCart('[{"variantId":1,"grams":500}]')).toEqual([{ variantId: 1, grams: 500 }])
  })

  test.each([null, '', 'abc', 'null', '{}', '[null, 1, "a"]', '[{"variantId":"1","grams":500}]'])(
    'ignore un contenu invalide : %s',
    (text) => expect(parseCart(text)).toEqual([]),
  )

  test('CMD-2 : ignore un poids nul, négatif ou qui ne suit pas le pas de 250 g', () => {
    const items = [0, -250, 300, 1.5, 250].map((grams, variantId) => ({ variantId, grams }))
    expect(parseCart(JSON.stringify(items))).toEqual([{ variantId: 4, grams: 250 }])
  })

  test('garde une seule ligne par variante', () => {
    const items = [{ variantId: 1, grams: 250 }, { variantId: 1, grams: 500 }]
    expect(parseCart(JSON.stringify(items))).toEqual([{ variantId: 1, grams: 500 }])
  })
})
