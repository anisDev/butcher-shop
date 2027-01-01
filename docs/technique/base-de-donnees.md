# Base de données

PostgreSQL 19.0. Ce schéma traduit les règles du dossier [métier](../metier/01-vision.md). Les tables sont décrites pour Prisma dans `server/prisma/contract.prisma`, et créées par les migrations du même dossier.

## ERD

```mermaid
erDiagram
    categories ||--o{ products : "contient"
    products ||--o{ variants : "se décline en"
    variants ||--o{ order_items : "est commandée dans"
    variants ||--o{ stock_movements : "a pour historique"
    users ||--o{ orders : "passe"
    users ||--o{ sessions : "ouvre"
    users ||--o{ stock_movements : "est l'auteur de"
    orders ||--|{ order_items : "contient"
    orders |o--o{ stock_movements : "provoque"

    categories {
        integer id PK
        text name UK
        integer position "ordre d'affichage"
    }

    products {
        integer id PK
        integer category_id FK
        text name UK
        text description
        boolean is_active
        timestamptz created_at
    }

    variants {
        integer id PK
        integer product_id FK
        text name "unique par article"
        integer price_per_kg_cents
        integer stock_grams
        integer low_stock_grams "5000 par défaut"
        boolean is_active
        timestamptz created_at
    }

    users {
        integer id PK
        text email UK "en minuscules"
        text password_hash
        text full_name
        text role "client, admin"
        timestamptz created_at
    }

    sessions {
        integer id PK
        integer user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz created_at
    }

    orders {
        integer id PK
        integer user_id FK
        text status "to_prepare, ready, picked_up, cancelled"
        timestamptz created_at
        timestamptz picked_up_at "vide avant le retrait"
    }

    order_items {
        integer id PK
        integer order_id FK
        integer variant_id FK
        text product_name "copie"
        text variant_name "copie"
        integer price_per_kg_cents "copie"
        integer weight_grams
        integer line_total_cents
    }

    stock_movements {
        integer id PK
        integer variant_id FK
        integer user_id FK
        integer order_id FK "vide hors commande"
        text reason "restock, order, cancellation, loss, correction"
        integer quantity_grams "positif ou négatif"
        timestamptz created_at
    }
```

Lecture : `||` veut dire « un seul », `o|` « zéro ou un », `o{` « zéro ou plusieurs » et `|{` « un ou plusieurs ».

## Évolutions prévues

L'ERD ci-dessus montre les tables qui existent. Chaque tâche ci-dessous ajoute sa migration, puis met l'ERD à jour.

| Tâche | Changement | Règle |
| --- | --- | --- |
| [T05](../tasks/T05-creer-l-api-des-comptes.md) | `users.phone`, vide pour un administrateur | `USR-10` |
| [T07](../tasks/T07-creer-l-api-des-commandes.md) | `orders.pickup_date`, et `orders.request_key` unique | `CMD-12` |
| [T12](../tasks/T12-aider-et-supprimer-un-compte.md) | Table `password_resets`, et `users.deleted_at` | `USR-11`, `USR-12` |

## Domaines

| Domaine | Tables | Spécification |
| --- | --- | --- |
| Catalogue | `categories`, `products`, `variants` | [Catalogue](../metier/02-catalogue.md) |
| Commandes | `orders`, `order_items` | [Commandes](../metier/03-commandes.md) |
| Stock | `stock_movements`, et `variants.stock_grams` | [Stock](../metier/04-stock.md) |
| Utilisateurs | `users`, `sessions` | [Utilisateurs](../metier/06-utilisateurs.md) |

Les statistiques n'ont pas de table : elles se calculent à partir des commandes et du stock.

## Conventions

- **Argent** : nombres entiers, en centimes. 32,90 € s'écrit `3290`.
- **Poids** : nombres entiers, en grammes. 1,5 kg s'écrit `1500`.
- **Dates** : `timestamptz`, pour garder un instant exact quel que soit le fuseau horaire.
- **Noms** : en anglais, en `snake_case`, au pluriel pour les tables.

Les nombres entiers évitent les erreurs d'arrondi des nombres à virgule.

## Contraintes vérifiées par PostgreSQL

La base refuse une donnée incorrecte, même en cas d'erreur dans `server`.

| Contrainte | Règle |
| --- | --- |
| `variants.price_per_kg_cents > 0` | `CAT-6` |
| `variants.stock_grams >= 0` | `STK-4` |
| `variants` : couple `product_id` et `name` unique | `CAT-2` |
| `order_items.weight_grams > 0` | `CMD-2` |
| `order_items` : couple `order_id` et `variant_id` unique | `CMD-6` |
| `orders.status`, `users.role` et `stock_movements.reason` : seules les valeurs listées dans l'ERD | `CMD-10`, `USR-3`, `STK-3` |
| `orders.picked_up_at` rempli uniquement si la commande est « Retirée » | `STA-3` |
| `stock_movements.quantity_grams` différent de zéro | `STK-3` |
| `stock_movements.order_id` rempli uniquement pour `order` et `cancellation` | `STK-3` |
| `users.email` unique et en minuscules | `USR-8` |
| Impossible de supprimer une ligne utilisée par une autre table | `CAT-7` |

Les autres règles, comme le pas de 250 g ou l'ordre des étapes, sont appliquées par `server`.

## Choix à connaître

- **Noms et prix copiés dans `order_items`** : une ancienne commande ne change pas quand le catalogue change (`CMD-5`).
- **Total de la commande non stocké** : c'est la somme des `line_total_cents`, il n'y a donc qu'une seule source.
- **Stock présent à deux endroits** : `variants.stock_grams` donne le stock actuel, `stock_movements` donne l'historique. Les deux sont toujours écrits dans la même transaction (`STK-3`).
- **Position des catégories non unique** : en cas d'égalité, le nom décide. Changer l'ordre reste ainsi simple (`CAT-11`).
- **Passer une commande est une seule transaction** : la commande, ses lignes, la baisse du stock et les mouvements sont enregistrés ensemble, ou pas du tout (`CMD-7`).
