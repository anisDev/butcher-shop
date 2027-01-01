const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const kilos = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

export const formatPrice = (cents: number) => euros.format(cents / 100)

export const formatWeight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${kilos.format(grams / 1000)} kg`

export const priceForWeight = (pricePerKgCents: number, grams: number) =>
  Math.round((pricePerKgCents * grams) / 1000)
