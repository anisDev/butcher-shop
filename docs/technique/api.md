# API

Endpoints de `server`. Les réponses sont en JSON, avec des noms en anglais. L'argent est en centimes et le poids en grammes.

## Endpoints

| Méthode et chemin | Rôle | Accès | Tâche |
| --- | --- | --- | --- |
| `GET /health` | Savoir si `server` et la base fonctionnent | Public | T02 |
| `GET /catalog` | Lire le catalogue visible par le client | Public | T02 |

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

## Erreurs

Toutes les erreurs ont la même forme :

```json
{ "error": { "code": "not_found", "message": "Cette adresse n'existe pas." } }
```

- `code` est stable : les applications s'en servent pour réagir.
- `message` est en français et peut être affiché.
- Le détail d'une erreur interne va dans les journaux de `server`, jamais dans la réponse.
