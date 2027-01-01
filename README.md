# Butcher Shop

Application de gestion d'une boucherie. Son but est de vendre de la viande à des clients.

## Structure

| Dossier | Rôle | Technologies |
| --- | --- | --- |
| `store/` | Application destinée aux clients | React, Vite, TypeScript |
| `admin/` | Application de gestion de la boucherie | React, Vite, TypeScript |
| `server/` | Base de données et endpoints utilisés par `store` et `admin` | Hono, Prisma, TypeScript |
| `docs/` | Spécifications et suivi des tâches | Markdown, Mermaid |
| `.claude/skills/` | Skills Claude Code pour planifier, développer, vérifier et finaliser une tâche | Markdown |

Les règles et les décisions du projet sont dans [docs/](docs/README.md). Toute évolution commence par là.

Le fichier `docker-compose.yml` lance `store`, `admin`, `server` et une base de données PostgreSQL 19.0 pour le développement. Les données sont conservées dans le volume `db_data`.

## Démarrage

### Avec Docker

Les identifiants de la base se trouvent dans `.env`, qui ne doit pas être versionné. S'il n'existe pas, le créer puis choisir un mot de passe :

```bash
cp .env.example .env
```

Lancer ensuite le projet :

```bash
docker compose up
```

### Sans Docker

Il faut Node.js et npm. Dans un terminal :

```bash
cd store
npm install
npm run dev
```

Dans un deuxième terminal :

```bash
cd admin
npm install
npm run dev
```

Pour `server`, il faut Node.js 24.12 ou plus récent, et PostgreSQL lancé avec `docker compose up db`. Si `.env` existait déjà, y ajouter les variables qui manquent, comme dans `.env.example`. Dans un troisième terminal :

```bash
cd server
npm install
npm run dev
```

### Base de données

`server` contient le schéma de la base et ses migrations. Elles ne sont pas lancées automatiquement au démarrage.

Créer les tables, puis ajouter les données d'exemple :

```bash
cd server
npm install
npm run db:migrate
npm run db:seed
```

| Commande | Rôle |
| --- | --- |
| `npm run db:migrate` | Applique les migrations qui manquent |
| `npm run db:seed` | Ajoute les données d'exemple, seulement si le catalogue est vide |
| `npm run db:plan -- --name <nom>` | Crée une migration après un changement de `prisma/contract.prisma`, sans l'appliquer |
| `npm test` | Teste `server` et les contraintes, dans une base séparée recréée à chaque fois |

### Adresses

- Store : http://localhost:5173
- Admin : http://localhost:5174
- Server : http://localhost:3000/catalog (accessible uniquement depuis cette machine)
- PostgreSQL : `localhost:5432` (accessible uniquement depuis cette machine)

## Déploiement

`store` et `admin` sont déployés sur Cloudflare Workers, avec un Worker par application : `butcher-shop-store` et `butcher-shop-admin`. Leur configuration se trouve dans `store/wrangler.jsonc` et `admin/wrangler.jsonc`.

Le workflow GitHub Actions `.github/workflows/ci-cd.yml` s'en charge :

- **Pull request vers `main`** : vérifie le lint, les types, le build, les tests de `server` et `docker-compose.yml`, sans déployer.
- **Push sur `main`** : fait les mêmes vérifications, puis déploie les deux applications si tout a réussi. `server` n'est pas encore déployé.

Il utilise deux secrets, à définir dans les réglages du dépôt GitHub :

| Secret | Contenu |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Jeton d'API Cloudflare créé avec le modèle « Edit Cloudflare Workers » |
| `CLOUDFLARE_ACCOUNT_ID` | Identifiant du compte Cloudflare |

## État du projet

Les deux applications sont des démonstrations d'une seule page, avec des données fictives qui reviennent à zéro au rechargement :

- **Store** : catalogue avec filtres, choix du poids et panier. La commande est simulée.
- **Admin** : suivi des commandes, prix et stock des produits.

- **Server** : lit le catalogue dans la base de données, qui contient des données d'exemple. Il n'est pas encore en ligne.

Les deux applications ne communiquent pas encore entre elles et n'utilisent pas encore la base. Le suivi est dans [docs/tasks/](docs/tasks/README.md).
