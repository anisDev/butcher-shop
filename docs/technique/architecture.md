# Architecture

## Vue d'ensemble

```mermaid
flowchart LR
    client([Client]) --> store["store<br/>React + Vite"]
    boss([Administrateur]) --> admin["admin<br/>React + Vite"]
    store -->|HTTP, JSON| server["server<br/>règles métier"]
    admin -->|HTTP, JSON| server
    server -->|SQL| db[("PostgreSQL")]
```

- `store` et `admin` n'accèdent jamais directement à la base de données.
- `server` contrôle chaque requête : l'utilisateur, son rôle, puis les règles métier.
- `store` et `admin` sont deux applications séparées, qui partagent le même `server`.

L'organisation interne de chaque application est décrite dans [Structure du code](structure-du-code.md).

## État actuel

| Élément | État |
| --- | --- |
| `store` | En ligne, avec des données fictives |
| `admin` | En ligne, avec des données fictives et sans connexion |
| `server` | Prêt à être mis en ligne, avec la lecture du catalogue |
| PostgreSQL | En développement. Base de production à créer, avec les 8 tables et des données d'exemple |

## Structure du dépôt

| Dossier ou fichier | Rôle |
| --- | --- |
| `store/` | Application du client |
| `admin/` | Application de l'administrateur |
| `server/` | Endpoints et règles métier |
| `docs/` | Spécifications et tâches |
| `.claude/skills/` | Skills utilisés pour réaliser les tâches |
| `docker-compose.yml` | Environnement de développement |
| `.github/` | Vérifications et déploiement |
| `render.yaml` | Configuration de `server` sur Render |

## Environnements

| | Développement | En ligne |
| --- | --- | --- |
| `store` et `admin` | Docker Compose ou npm | Cloudflare Workers |
| `server` | Docker Compose ou npm | Render (`DT-27`), à partir de T03 |
| PostgreSQL | Docker Compose | Neon (`DT-27`), à partir de T03 |
| Secrets | Fichier `.env`, non versionné | Réglages de GitHub, Cloudflare et Render |

## Déploiement

1. Une pull request vérifiée est fusionnée dans `main`, ce qui lance GitHub Actions.
2. Le lint, les types, les tests, le build et `docker-compose.yml` sont vérifiés.
3. Si tout réussit, `server` est déployé. Render garde l'ancienne version tant que `GET /health` de la nouvelle ne répond pas `200`.
4. Quand la nouvelle version de `server` répond, `store` et `admin` sont déployés avec le secret partagé.

Une pull request lance les mêmes vérifications, sans déployer.

## Hébergement de `server`

| Élément | Hébergeur | Limites de l'offre gratuite |
| --- | --- | --- |
| `store` et `admin` | Cloudflare Workers | [100 000 requêtes relayées par jour](https://developers.cloudflare.com/workers/platform/limits/). Les pages et les images ne comptent pas |
| `server` | Render, à Francfort | [S'arrête après 15 minutes sans visite](https://render.com/docs/free), puis met environ 1 minute à redémarrer. 750 heures par mois |
| PostgreSQL 19 | Neon, à Francfort | [1 Go, 100 heures de calcul par mois, retour en arrière limité à 6 heures](https://neon.com/docs/introduction/plans) |

- **Pourquoi pas Cloudflare pour `server`** : son offre gratuite accorde 10 ms de calcul par requête. Un essai avec `bcryptjs` au coût 10 a pris environ 92 ms.
- **Render déconseille son offre gratuite pour la production.** C'est acceptable pour une démonstration publique (`VIS-5`), pas pour une vraie boucherie. L'offre payante supprime l'arrêt automatique, sans changer le code.
- **Render appelle `GET /health` toutes les quelques secondes**, ce qui empêche Neon de se mettre en pause tant que `server` est actif. Les 100 heures de calcul permettent environ 400 heures d'activité par mois, à la plus petite taille de Neon.
- **Aucune carte bancaire** n'est enregistrée chez Render : en cas de dépassement, le service est suspendu et non facturé.

### Relais des requêtes

```mermaid
flowchart LR
    browser([Navigateur]) -->|"/api/…"| worker["Worker de store ou admin"]
    worker -->|"requête + secret"| server["server (Render)"]
    server --> db[("PostgreSQL (Neon)")]
```

Le navigateur n'appelle que l'adresse du site où il se trouve. Le Worker relaie les adresses `/api/…` vers `server`. Le cookie de session est donc accepté par tous les navigateurs, et aucune configuration CORS n'est nécessaire. En développement, Vite fait le même relais.

Si `server` ne répond pas en JSON dans les 20 secondes, le Worker répond `503` avec le code `server_starting`. La page peut ainsi proposer de réessayer, au lieu d'attendre la minute de redémarrage.
