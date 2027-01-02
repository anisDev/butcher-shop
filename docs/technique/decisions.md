# Décisions techniques

Une ligne par décision. Quand un choix change, on garde l'ancienne ligne avec le statut « Remplacé par DT-x » et on en ajoute une nouvelle.

| N° | Décision | Raison | Statut |
| --- | --- | --- | --- |
| DT-1 | Un seul dépôt pour `store`, `admin`, `server` et `docs` | Une modification qui touche plusieurs parties reste dans un seul commit | Décidé |
| DT-2 | `store` et `admin` sont deux applications séparées | Publics différents, et le code de gestion n'est pas envoyé aux clients | Décidé |
| DT-3 | React et Vite pour `store` et `admin` | Choix du projet | Décidé |
| DT-4 | TypeScript partout, pas de JavaScript | Les erreurs de type sont trouvées avant l'exécution | Décidé |
| DT-5 | PostgreSQL, dernière version stable (19.0) | Base relationnelle, adaptée aux liens entre produits, commandes et utilisateurs | Décidé |
| DT-6 | Docker Compose pour le développement uniquement | Même environnement sur chaque machine, lancé en une commande | Décidé |
| DT-7 | `store` et `admin` hébergés sur Cloudflare Workers | Gratuit, ce qui convient à un projet de veille technique | Décidé |
| DT-8 | GitHub Actions vérifie puis déploie à chaque push sur `main` | Rien n'est déployé si une vérification échoue | Décidé |
| DT-9 | Aucun secret dans le dépôt | Le dépôt est public | Décidé |
| DT-10 | Spec-Driven Development, avec les spécifications dans `docs/` | Les décisions restent écrites, à côté du code | Décidé |
| DT-11 | Authentification développée dans le projet, avec un outil comme bcrypt | Choix du projet | Décidé |
| DT-12 | Sessions dans PostgreSQL plutôt que jetons JWT | La déconnexion est immédiate. Un JWT reste valable jusqu'à son expiration, sauf mécanisme en plus | Décidé |
| DT-13 | Argent en centimes et poids en grammes, en nombres entiers | Pas d'erreur d'arrondi | Décidé |
| DT-14 | `server` développé d'abord en local avec Docker, comme une application Node.js | bcrypt dépasse la limite du plan gratuit de Cloudflare Workers ([détail](architecture.md#hébergement-de-server)) | Décidé |
| DT-15 | Tâches numérotées (T01, T02…) dans `docs/tasks/`, avec cinq statuts | Le suivi reste versionné avec le code et les spécifications | Décidé |
| DT-16 | Front-end en conteneurs (pages) et composants réutilisables ([détail](structure-du-code.md#front-end--store-et-admin)) | Une page reste lisible, et les composants servent à plusieurs endroits | Décidé |
| DT-17 | React Router 8 en mode « data » | Les pages, le chargement et la modification des données sont gérés au même endroit, sans autre bibliothèque | Décidé |
| DT-18 | `server` en quatre couches : routes, services, repositories, données ([détail](structure-du-code.md#back-end--server)) | Les règles métier sont séparées de HTTP et de la base, donc faciles à tester | Décidé |
| DT-19 | Prisma ORM 8 pour accéder à PostgreSQL et gérer les migrations | Plus simple que le SQL écrit à la main quand le projet grandit | Décidé |
| DT-20 | Hono comme framework HTTP, avec Zod pour valider les requêtes | Léger, en TypeScript, et fonctionne sur Node.js comme sur Cloudflare Workers, donc indépendant de l'hébergeur | Décidé |
| DT-21 | Vitest pour tous les tests, front-end et back-end | Un seul outil, et il fonctionne avec Vite | Décidé |
| DT-22 | Une branche et une pull request par tâche. `main` ne reçoit que des tâches vérifiées | Un push sur `main` met les sites en ligne | Décidé |
| DT-23 | Identifiants en `integer` | Un `bigint` dépasse ce qu'un nombre JavaScript ou JSON représente exactement. 2 milliards de lignes suffisent largement | Décidé |
| DT-24 | Quatre skills pour les tâches : planifier, développer, vérifier, finaliser ([détail](../tasks/README.md#skills)) | La même méthode est suivie pour chaque tâche | Décidé |
| DT-25 | Node.js exécute directement le TypeScript de `server`, sans étape de build | [Fonction stable de Node.js](https://nodejs.org/docs/latest-v26.x/api/typescript.html), donc un outil de moins. `tsc` vérifie les types à part | Décidé |
| DT-26 | Toutes les erreurs de `server` ont la même forme ([détail](api.md#erreurs)) | `store` et `admin` les traitent de la même façon, et aucun détail interne n'est révélé | Décidé |
| DT-27 | `server` sur Render et PostgreSQL 19 sur Neon, tous deux à Francfort et gratuits ([détail](architecture.md#hébergement-de-server)) | Node.js classique, donc bcrypt fonctionne. Neon garde la base, alors que celle de Render expire après 30 jours | Décidé |
| DT-28 | Les Workers de `store` et `admin` relaient `/api/…` vers `server` ([détail](architecture.md#relais-des-requêtes)) | Une seule adresse pour le navigateur : le cookie de session fonctionne partout, sans CORS | Décidé |
| DT-29 | Mots de passe hachés avec le paquet `bcrypt`, au coût 10 | Outil demandé pour le projet, au coût minimum de l'OWASP, car le serveur gratuit est lent | Décidé |
| DT-30 | Le responsable du projet applique les migrations en production avant la fusion. `server` se déclare en panne si une migration attendue par son code manque. Une base plus récente est acceptée | Il garde la main, et un oubli se voit tout de suite | Décidé |
| DT-31 | Une migration ajoute sans rien casser : l'ancienne version de `server` doit continuer à fonctionner avec la nouvelle base | La base est modifiée un peu avant la mise en ligne du code | Décidé |
| DT-32 | Playwright pour tester le parcours complet dans un navigateur | Vérifie ensemble `store`, `admin`, `server` et la base, sur ordinateur et sur mobile | Décidé |
| DT-33 | Le relais de chaque site donne son adresse à `server` dans `X-Site-Origin`. `server` la compare à `Origin` avant toute modification | Rien à configurer, et une page de `store` ne peut pas agir dans `admin` | Décidé |
| DT-34 | `zod` contrôle les données reçues, `libphonenumber-js` les numéros de téléphone | Outils courants et typés, plus sûrs que des contrôles écrits à la main | Décidé |

## À savoir sur bcrypt

L'[OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) recommande d'abord Argon2id pour un nouveau projet, et bcrypt quand Argon2id n'est pas disponible. bcrypt reste un choix correct avec un coût de 10 ou plus, et c'est l'outil demandé pour ce projet (`DT-29`).

## À savoir sur Prisma 8

Prisma 8 change beaucoup par rapport à la version 7. Les anciens tutoriels ne correspondent donc plus.

| Besoin | Commande |
| --- | --- |
| Préparer le client après un changement du schéma | `npm run db:emit` |
| Créer une migration, sans l'appliquer | `npm run db:plan -- --name <nom>` |
| Appliquer les migrations | `npm run db:migrate` |

- Les migrations sont des fichiers TypeScript, [à relire avant de les appliquer](https://www.prisma.io/docs/orm/migrations/generating-a-migration).
- Les contraintes `CHECK` s'écrivent [dans le schéma](https://www.prisma.io/docs/orm/contract-authoring/psl-syntax), avec `@@check`.
- Un `enum` est enregistré en texte, avec une contrainte sur ses valeurs. Cela correspond à l'ERD.
- Il n'y a pas de migration inverse : pour revenir en arrière, [on crée une nouvelle migration](https://www.prisma.io/docs/orm/migrations/rollbacks-and-recovery).
- La version minimale de PostgreSQL est [la 15](https://www.prisma.io/docs/orm/supported-versions). La documentation ne cite pas la 19, mais l'essai fait dans T01 a réussi avec PostgreSQL 19.0.

Claude prépare les migrations et les applique à la base de développement. Le responsable du projet les relit, et lui seul décide de les appliquer en production.
