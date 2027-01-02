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

`store` a besoin de `server` pour afficher le catalogue. Pour `server`, il faut Node.js 24.12 ou plus récent, et PostgreSQL lancé avec `docker compose up db`. Si `.env` existait déjà, y ajouter les variables qui manquent, comme dans `.env.example`. Dans un troisième terminal :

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
| `npm run admin:create` | Crée un administrateur. Le mot de passe est demandé sans être affiché |
| `npm test` | Teste `server` et les contraintes, dans une base séparée recréée à chaque fois |

### Adresses

Elles sont accessibles uniquement depuis cette machine.

- Store : http://localhost:5173
- Admin : http://localhost:5174
- Server : http://localhost:3000/health
- PostgreSQL : `localhost:5432`

`server` refuse une requête directe sans le secret `PROXY_SECRET`, sauf `/health`. Passer par un site, qui l'ajoute : http://localhost:5173/api/catalog

## Déploiement

| Partie | Hébergeur | Configuration |
| --- | --- | --- |
| `store` et `admin` | Cloudflare Workers : `butcher-shop-store` et `butcher-shop-admin` | `store/wrangler.jsonc` et `admin/wrangler.jsonc` |
| `server` | Render : `butcher-shop-server` | `render.yaml` |
| PostgreSQL 19 | Neon | Console de Neon |

Chaque site a un Worker (`worker/index.ts`) qui relaie les adresses `/api/…` vers `server` avec un secret partagé.

Le workflow GitHub Actions `.github/workflows/ci-cd.yml` s'en charge :

- **Pull request vers `main`** : vérifie le lint, les types, le build, les tests et `docker-compose.yml`, sans déployer.
- **Push sur `main`** : fait les mêmes vérifications, puis déploie `server`, attend que sa nouvelle version réponde, et déploie ensuite `store` et `admin`. Au premier échec, la suite n'est pas déployée.

Il utilise ces valeurs, à définir dans les réglages du dépôt GitHub :

| Secret | Contenu |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Jeton d'API Cloudflare créé avec le modèle « Edit Cloudflare Workers » |
| `CLOUDFLARE_ACCOUNT_ID` | Identifiant du compte Cloudflare |
| `RENDER_DEPLOY_HOOK_URL` | Adresse de déploiement de `server`, dans Render : Settings > Deploy Hook |
| `PROXY_SECRET` | Secret partagé, créé par Render : Environment > `PROXY_SECRET`. GitHub Actions le transmet aux deux Workers |

| Variable | Contenu |
| --- | --- |
| `SERVER_URL` | Adresse publique de `server`, sans `/` à la fin, comme `https://butcher-shop-server.onrender.com` |

### Première mise en ligne

Render lit `render.yaml` dans `main`. Le service se crée donc après la fusion. D'ici là, le job « Déployer server » échoue et les sites gardent leur version précédente.

1. Dans [Neon](https://console.neon.tech), créer un projet PostgreSQL **19** dans la région **Frankfurt**. Copier son adresse de connexion directe, c'est-à-dire avec l'option « Connection pooling » désactivée.
2. Créer les tables et les données d'exemple, avec les commandes de la partie suivante.
3. Fusionner dans `main`.
4. Dans [Render](https://dashboard.render.com), choisir New > Blueprint, puis ce dépôt et la branche `main`. Coller l'adresse de Neon dans `DATABASE_URL`. Ne pas enregistrer de carte bancaire.
5. Enregistrer les valeurs dans GitHub. Chaque secret est demandé sans être affiché :

   ```bash
   gh secret set RENDER_DEPLOY_HOOK_URL
   ```

   ```bash
   gh secret set PROXY_SECRET
   ```

   ```bash
   gh variable set SERVER_URL
   ```

6. Dans l'onglet Actions de GitHub, ouvrir la dernière exécution et choisir « Re-run failed jobs ».

### Appliquer une migration en production

À faire **avant** de fusionner une tâche qui contient une migration, depuis la branche de cette tâche. L'ancienne version de `server` continue à fonctionner avec la nouvelle base.

La commande demande l'adresse de Neon sans l'afficher, et l'oublie ensuite :

```bash
(cd server && printf 'Adresse Neon : ' && read -rs DATABASE_URL && echo && export DATABASE_URL && npm run db:migrate -- --no-advance-ref)
```

La première fois seulement, ajouter ensuite les données d'exemple :

```bash
(cd server && printf 'Adresse Neon : ' && read -rs DATABASE_URL && echo && export DATABASE_URL && npm run db:seed)
```

### Créer l'administrateur en production

À faire une seule fois, après la migration qui ajoute le téléphone. La commande demande l'adresse de Neon, puis le nom, l'adresse e-mail et le mot de passe :

```bash
(cd server && printf 'Adresse Neon : ' && read -rs DATABASE_URL && echo && export DATABASE_URL && npm run admin:create)
```

### Migration oubliée

Si une migration est oubliée, `GET /health` répond `503`, Render garde l'ancienne version en ligne et GitHub Actions ne déploie pas les sites. Il suffit alors d'appliquer la migration, puis de relancer les jobs en échec.

### Revenir en arrière

| Problème | Solution |
| --- | --- |
| Une version ne fonctionne pas | Sur GitHub, ouvrir sa pull request, choisir « Revert », puis fusionner. Tout est vérifié et redéployé |
| C'est urgent | Remettre la version précédente avec « Rollback » dans Render, ou dans les déploiements du Worker sur Cloudflare. Faire ensuite le « Revert » |
| Des données sont perdues | Dans Neon, restaurer la base à un moment des 6 dernières heures |

Ne pas annuler une migration : elle ajoute sans rien casser, donc l'ancien code fonctionne avec la nouvelle base. Pour la corriger, en créer une nouvelle.

## État du projet

- **Store** : affiche le catalogue de la base, avec les prix et la disponibilité. Le panier est conservé dans le navigateur. La commande est simulée.
- **Admin** : démonstration d'une seule page, avec des données fictives qui reviennent à zéro au rechargement.
- **Server** : lit le catalogue dans la base de données, qui contient des données d'exemple. Il est en ligne.

Le suivi est dans [docs/tasks/](docs/tasks/README.md).
