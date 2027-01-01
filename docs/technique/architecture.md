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
| `server` | En développement uniquement, avec la lecture du catalogue |
| PostgreSQL | En développement uniquement, avec les 8 tables et des données d'exemple |

## Structure du dépôt

| Dossier ou fichier | Rôle |
| --- | --- |
| `store/` | Application du client |
| `admin/` | Application de l'administrateur |
| `server/` | Endpoints et règles métier |
| `docs/` | Spécifications et tâches |
| `.claude/skills/` | Skills utilisés pour réaliser les tâches |
| `docker-compose.yml` | Environnement de développement |
| `.github/workflows/ci-cd.yml` | Vérifications et déploiement |

## Environnements

| | Développement | En ligne |
| --- | --- | --- |
| `store` et `admin` | Docker Compose ou npm | Cloudflare Workers |
| `server` | Docker Compose ou npm | À choisir (`Q-1`) |
| PostgreSQL | Docker Compose | À choisir (`Q-1`) |
| Secrets | Fichier `.env`, non versionné | Secrets GitHub pour le déploiement |

## Déploiement

1. Une pull request vérifiée est fusionnée dans `main`, ce qui lance GitHub Actions.
2. Le lint, les types, le build et `docker-compose.yml` sont vérifiés.
3. Si tout réussit, `store` et `admin` sont déployés.

Une pull request lance les mêmes vérifications, sans déployer.

## Hébergement de `server`

C'est la question ouverte `Q-1`. Deux contraintes sont connues :

- **bcrypt demande trop de calcul pour Cloudflare Workers gratuit.** Ce plan accorde [10 ms de calcul par requête](https://developers.cloudflare.com/workers/platform/limits/). Un essai local avec `bcryptjs` au coût 10 a pris environ 92 ms.
- **Les cookies dépendent de l'adresse.** Si `server` est sur un autre domaine que `store` et `admin`, certains navigateurs bloqueront le cookie de session.

Décision `DT-14` : développer d'abord `server` en local avec Docker, comme une application Node.js classique, puis choisir l'hébergeur avant la mise en ligne.
