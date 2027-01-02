# API

Endpoints de `server`. Les réponses sont en JSON, avec des noms en anglais. L'argent est en centimes et le poids en grammes.

## Accès à `server`

`GET /health` est le seul endpoint accessible directement. Le Worker du site ajoute ces en-têtes aux requêtes qu'il relaie. Si le visiteur les envoie lui-même, ils sont remplacés :

| En-tête | Contenu |
| --- | --- |
| `X-Proxy-Secret` | Le secret partagé (`AUT-11`). Sans lui, la réponse est `403` |
| `X-Client-IP` | L'adresse IP du visiteur, donnée par Cloudflare. Vide si elle est inconnue, absente en développement |
| `X-Site-Origin` | L'adresse du site. `server` la compare à `Origin` avant toute modification (`AUT-12`) |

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

Les droits des endpoints de connexion sont décrits dans [Authentification](authentification.md#endpoints).

## Connexion

`POST /auth/register` reçoit les quatre champs, et `POST /auth/login` seulement `email` et `password` :

```json
{
  "email": "camille@exemple.fr",
  "password": "une phrase de passe",
  "fullName": "Camille Martin",
  "phone": "06 12 34 56 78"
}
```

`POST /auth/register`, `POST /auth/login` et `GET /auth/me` renvoient l'utilisateur. `phone` vaut `null` pour un administrateur :

```json
{
  "user": {
    "email": "camille@exemple.fr",
    "fullName": "Camille Martin",
    "phone": "+33612345678",
    "role": "client"
  }
}
```

| Endpoint | Succès | Erreurs possibles |
| --- | --- | --- |
| `POST /auth/register` | `201` et le cookie de session | `invalid_input`, `email_taken`, `too_many_attempts`, `already_authenticated` |
| `POST /auth/login` | `200` et le cookie de session | `invalid_input`, `invalid_credentials`, `too_many_attempts` |
| `POST /auth/logout` | `204`, même sans session. Le cookie est effacé | |
| `GET /auth/me` | `200` | `unauthenticated` |

Un champ inconnu, comme `role`, est ignoré (`USR-6`). Ces réponses ne sont jamais gardées en cache.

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
| PostgreSQL répond et toutes les migrations connues du code sont appliquées | `200` et `{ "status": "ok", "version": "…" }` |
| PostgreSQL ne répond pas en 5 secondes | `503` et l'erreur `database_unavailable` |
| Une migration manque (`DT-30`) | `503` et l'erreur `migration_missing`. Son nom est dans les journaux |

`version` est le commit déployé, ou `development`. Une base plus récente que le code est acceptée (`DT-31`).

## Erreurs

Toutes les erreurs ont la même forme :

```json
{ "error": { "code": "not_found", "message": "Cette adresse n'existe pas." } }
```

Quand un champ de formulaire est en cause, `fields` donne un message pour chacun :

```json
{
  "error": {
    "code": "invalid_input",
    "message": "Certaines informations sont manquantes ou incorrectes.",
    "fields": { "password": "Choisissez au moins 12 caractères." }
  }
}
```

| `code` | Statut HTTP | Sens |
| --- | --- | --- |
| `invalid_input` | 400 | Une information manque ou est incorrecte |
| `invalid_credentials` | 401 | Adresse e-mail ou mot de passe incorrect |
| `unauthenticated` | 401 | Il faut se connecter |
| `access_denied` | 403 | Le rôle de l'utilisateur ne suffit pas |
| `forbidden` | 403 | La requête ne vient pas de `store` ou de `admin` |
| `forbidden_origin` | 403 | La modification est demandée par un autre site |
| `not_found` | 404 | L'adresse n'existe pas |
| `email_taken` | 409 | L'adresse e-mail a déjà un compte |
| `already_authenticated` | 409 | Il faut se déconnecter avant de créer un compte |
| `payload_too_large` | 413 | La demande dépasse 100 Ko |
| `too_many_attempts` | 429 | Trop d'essais. Le message dit quand réessayer |
| `internal_error` | 500 | Erreur imprévue dans `server` |
| `database_unavailable` | 503 | PostgreSQL ne répond pas |
| `migration_missing` | 503 | La base n'est pas à jour |
| `server_starting` | 503 | Réponse du Worker : `server` redémarre ou ne répond pas. Réessayer |

- `code` est stable : les applications s'en servent pour réagir.
- `message` est en français et peut être affiché.
- Le détail d'une erreur interne va dans les journaux de `server`, jamais dans la réponse.
