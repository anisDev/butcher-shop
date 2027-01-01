# Butcher Shop

Application de gestion d'une boucherie. Son but est de vendre de la viande à des clients.

## Structure

| Dossier | Rôle | Technologies |
| --- | --- | --- |
| `store/` | Application destinée aux clients | React, Vite, TypeScript |
| `admin/` | Application de gestion de la boucherie | React, Vite, TypeScript |
| `server/` | Endpoints utilisés par `store` et `admin` (vide pour le moment) | À définir |

Le fichier `docker-compose.yml` lance `store`, `admin` et une base de données PostgreSQL 19.0 pour le développement. Les données sont conservées dans le volume `db_data`.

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

### Adresses

- Store : http://localhost:5173
- Admin : http://localhost:5174
- PostgreSQL : `localhost:5432` (accessible uniquement depuis cette machine)

## Déploiement

`store` et `admin` sont prévus pour Cloudflare Workers, avec un Worker par application. Leur configuration se trouve dans `store/wrangler.jsonc` et `admin/wrangler.jsonc`.

| Réglage Cloudflare | Store | Admin |
| --- | --- | --- |
| Nom du Worker | `butcher-shop-store` | `butcher-shop-admin` |
| Root directory | `store` | `admin` |
| Build command | `npm run build` | `npm run build` |
| Deploy command | `npx wrangler deploy` | `npx wrangler deploy` |

## État du projet

`store` et `admin` contiennent pour l'instant la page de départ de Vite. Les fonctionnalités et le serveur restent à développer.
