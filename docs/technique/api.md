# API

Endpoints de `server`. Les réponses sont en JSON, avec des noms en anglais. L'argent est en centimes et le poids en grammes.

## Endpoints

| Méthode et chemin | Rôle | Accès | Tâche |
| --- | --- | --- | --- |
| `GET /health` | Savoir si `server` et la base fonctionnent | Public | T02 |
| `GET /catalog` | Lire le catalogue visible par le client | Public | T02 |
| `GET /pickup-days` | Lire les jours de retrait possibles | Public | T07 |
| `POST /orders` | Passer une commande | Client | T07 |
| `GET /orders` et `GET /orders/:id` | Lire ses commandes | Client | T07 |
| `POST /orders/:id/cancel` | Annuler sa commande | Client | T07 |
| `GET /admin/orders` et `GET /admin/orders/:id` | Lire toutes les commandes | Administrateur | T08 |
| `POST /admin/orders/:id/status` | Changer l'étape d'une commande | Administrateur | T08 |
| `GET /admin/catalog` | Lire tout le catalogue, même désactivé | Administrateur | T10 |
| `POST` et `PATCH` sur `/admin/categories`, `/admin/products` et `/admin/variants` | Gérer le catalogue | Administrateur | T10 |
| `GET` et `POST /admin/variants/:id/movements` | Lire et ajouter des mouvements de stock | Administrateur | T11 |
| `GET /admin/customers` | Chercher un client | Administrateur | T12 |
| `POST /admin/customers/:id/password-reset` | Créer un lien de réinitialisation | Administrateur | T12 |
| `GET /admin/statistics` | Lire les statistiques | Administrateur | T14 |

Les endpoints à partir de T07 donnent la direction : leur format exact sera écrit ici pendant leur tâche. Depuis un site, chaque adresse commence par `/api`, que le Worker retire avant de relayer (`DT-28`).

Les endpoints de connexion sont décrits dans [Authentification](authentification.md#endpoints).

## `GET /catalog`

```json
{
  "categories": [
    {
      "id": 1,
      "name": "Bœuf",
      "products": [
        {
          "id": 2,
          "name": "Steak haché",
          "description": "Haché à la commande",
          "variants": [
            {
              "id": 2,
              "name": "Standard",
              "pricePerKgCents": 1590,
              "stock": { "status": "low", "remainingGrams": 4000 }
            }
          ]
        }
      ]
    }
  ]
}
```

| `stock.status` | Sens | `remainingGrams` |
| --- | --- | --- |
| `available` | Stock au-dessus du seuil d'alerte, ou égal | Absent, pour ne pas révéler le stock |
| `low` | Stock bas | Poids commandable, arrondi aux 250 g inférieurs |
| `out` | Épuisé : moins de 250 g | Absent |

## `GET /health`

| Situation | Réponse |
| --- | --- |
| PostgreSQL répond | `200` et `{ "status": "ok" }` |
| PostgreSQL ne répond pas en 5 secondes | `503` et l'erreur `database_unavailable` |

## Erreurs

Toutes les erreurs ont la même forme :

```json
{ "error": { "code": "not_found", "message": "Cette adresse n'existe pas." } }
```

| `code` | Statut HTTP | Sens |
| --- | --- | --- |
| `not_found` | 404 | L'adresse n'existe pas |
| `internal_error` | 500 | Erreur imprévue dans `server` |
| `database_unavailable` | 503 | PostgreSQL ne répond pas |

- `code` est stable : les applications s'en servent pour réagir.
- `message` est en français et peut être affiché.
- Le détail d'une erreur interne va dans les journaux de `server`, jamais dans la réponse.
