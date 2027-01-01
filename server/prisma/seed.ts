import { getDatabaseUrl } from '../src/config.ts'
import { createDb, type Db } from '../src/db/client.ts'

// Données d'exemple pour le développement. Les produits sont fictifs.
// Les catégories sont dans leur ordre d'affichage.
const catalog = [
  {
    category: 'Bœuf',
    products: [
      { name: 'Entrecôte', description: 'À griller ou à poêler', pricePerKgCents: 3290, stockGrams: 12_000 },
      { name: 'Steak haché', description: 'Haché à la commande', pricePerKgCents: 1590, stockGrams: 4_000 },
      { name: 'Paleron', description: 'Pour les plats mijotés', pricePerKgCents: 1490, stockGrams: 9_000 },
    ],
  },
  {
    category: 'Veau',
    products: [
      { name: 'Escalope de veau', description: 'Tranches fines, cuisson rapide', pricePerKgCents: 2790, stockGrams: 7_000 },
      { name: 'Osso buco', description: 'Jarret avec os à moelle', pricePerKgCents: 1890, stockGrams: 0 },
    ],
  },
  {
    category: 'Agneau',
    products: [
      { name: "Gigot d'agneau", description: 'À rôtir au four', pricePerKgCents: 2390, stockGrams: 8_000 },
      { name: "Côtelettes d'agneau", description: 'À griller', pricePerKgCents: 2690, stockGrams: 6_000 },
    ],
  },
  {
    category: 'Volaille',
    products: [
      { name: 'Filet de poulet', description: 'Sans peau', pricePerKgCents: 1390, stockGrams: 15_000 },
      { name: 'Cuisse de poulet', description: 'À rôtir ou à mijoter', pricePerKgCents: 790, stockGrams: 11_000 },
    ],
  },
]

/** Ajoute les données d'exemple dans une base sans catalogue. Renvoie false si elle en a déjà un. */
export async function seed(db: Db): Promise<boolean> {
  return db.transaction(async (tx) => {
    const { Category, Product, StockMovement, User, Variant } = tx.orm.public

    if (await Category.first()) return false

    const email = 'admin@exemple.invalid'
    // Il existe déjà si le catalogue a été vidé sans supprimer les utilisateurs.
    const admin =
      (await User.first({ email })) ??
      (await User.create({
        email,
        fullName: "Administrateur d'exemple",
        // Ce n'est pas une empreinte valide : personne ne peut se connecter avec ce compte.
        passwordHash: '!',
        role: 'admin',
      }))

    for (const [position, { category, products }] of catalog.entries()) {
      const { id: categoryId } = await Category.create({ name: category, position })

      for (const { stockGrams, pricePerKgCents, ...product } of products) {
        const { id: productId } = await Product.create({ ...product, categoryId })
        const variant = await Variant.create({
          productId,
          name: 'Standard',
          pricePerKgCents,
          stockGrams,
        })

        if (stockGrams > 0) {
          await StockMovement.create({
            variantId: variant.id,
            userId: admin.id,
            reason: 'restock',
            quantityGrams: stockGrams,
          })
        }
      }
    }

    return true
  })
}

if (import.meta.main) {
  const db = createDb(getDatabaseUrl())
  try {
    const added = await seed(db)
    console.log(added ? "Données d'exemple ajoutées." : 'La base contient déjà un catalogue : rien à faire.')
  } finally {
    await db.close()
  }
}
