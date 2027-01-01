# T02 : Créer l'API du catalogue

## Que construisons-nous ?

Le premier endpoint de `server`. Il lit la base de données et renvoie le catalogue visible par le client : catégories, articles, variantes, prix au kilo et disponibilité.

Cette tâche met aussi en place les quatre couches de `server`, que les tâches suivantes réutiliseront.

## Quel est le problème ?

Après T01, les produits sont dans PostgreSQL, mais aucune application ne peut les lire. `store` affiche toujours une liste écrite dans son code.

## Pourquoi est-ce un problème ?

- Le client ne voit ni les vrais prix, ni ce qui est épuisé.
- `store` et `admin` ne peuvent pas partager les mêmes produits.
- Les commandes ont besoin des variantes de la base : sans catalogue, on ne peut pas commander.

Le catalogue vient avant la connexion, car il se consulte sans compte (`CMD-8`). C'est donc le plus petit parcours qui traverse toutes les couches.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Application Hono, quatre couches, endpoints `GET /catalog` et `GET /health` |
| `store` | Non | |
| `admin` | Non | |

`docker-compose.yml` change aussi, pour lancer `server` en développement.

**Dépend de** : [T01](T01-creer-la-base-de-donnees.md), fusionnée dans `main`.

**Non inclus** :

- L'affichage de ce catalogue dans `store`. Chaque fusion met `store` en ligne : il serait cassé tant que `server` n'est pas hébergé (`Q-1`).
- La gestion du catalogue par l'administrateur, qui demande d'abord la connexion.

**Règles appliquées** :

- Métier : `VIS-3`, `CAT-1`, `CAT-2`, `CAT-4`, `CAT-5`, `CAT-8`, `CAT-9`, `CAT-10`, `CAT-11`, `CAT-12`, `STK-7`, `STK-8`, `CMD-8`
- Technique : `AUT-11`, `DT-9`, `DT-13`, `DT-14`, `DT-18`, `DT-19`, `DT-20`, `DT-21`, `DT-25`, `DT-26`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Un ou plusieurs endpoints ? | Un seul, `GET /catalog`, qui renvoie tout | Le catalogue est petit, et la page l'affiche en entier |
| Où filtrer et calculer la disponibilité ? | Dans `services` | Ce sont des règles métier (`DT-18`) |
| Comment ne pas révéler le stock exact ? | La réponse contient la quantité restante uniquement si le stock est bas | La cacher dans l'interface ne suffirait pas : la réponse de l'API est lisible par tous |
| Quel poids restant annoncer ? | Le poids commandable, arrondi aux 250 g inférieurs | Le poids se choisit par pas de 250 g (`CMD-2`) |
| Comment trier les noms ? | Dans `services`, selon l'ordre alphabétique français | « Épaule » doit venir avant « Filet » |
| Comment lancer `server` ? | Node.js exécute directement le TypeScript | `DT-25` |
| Quel port ? | 3000, accessible uniquement depuis cette machine, comme PostgreSQL | Pas d'accès depuis le réseau en développement |
| Les migrations se lancent-elles avec `server` ? | Non, avec une commande séparée | Le responsable du projet garde la main sur les migrations |
| Que faire si T01 n'est pas encore fusionnée ? | Partir de la branche de T01 | T02 a besoin de ses tables. T01 doit donc être fusionnée avant T02 |
| Que lit le repository ? | Tout le catalogue, même désactivé | Le choix de ce qui est visible est une règle métier, donc dans `services` |
| Comment transmettre le mot de passe de la base dans Docker ? | À part de l'adresse, avec `PGPASSWORD` | Un caractère spécial ne casse pas l'adresse |
| Combien de temps attendre PostgreSQL ? | 5 secondes, pour se connecter et pour chaque requête | Une base bloquée accepte les requêtes sans répondre : mieux vaut une erreur claire qu'une attente sans fin |

Le format exact des réponses est dans [API](../technique/api.md).

## Étapes

- [x] 1. Ajouter Hono et créer l'application, séparée de son démarrage pour pouvoir la tester sans ouvrir de port.
- [x] 2. Lire la configuration (port, adresse de la base, origines autorisées) et refuser de démarrer s'il manque une valeur.
- [x] 3. Mettre en place le format d'erreur commun et l'accès limité à `store` et `admin`.
- [x] 4. Créer `GET /health`, qui vérifie aussi la connexion à PostgreSQL.
- [x] 5. Créer le repository du catalogue, qui lit les catégories, les articles et les variantes.
- [x] 6. Créer le service du catalogue : éléments visibles, ordre et disponibilité.
- [x] 7. Créer la route `GET /catalog`.
- [x] 8. Tester le service règle par règle, puis le repository et la route sur la base de test.
- [x] 9. Ajouter `server` à `docker-compose.yml`, démarré quand PostgreSQL est prêt.
- [x] 10. Mettre à jour `.env.example`, le `README.md` et l'état actuel dans [Architecture](../technique/architecture.md).

## Critères de fin

- [x] `docker compose up` lance `server`, et `GET /health` répond `200`.
- [x] Si PostgreSQL est arrêté, `GET /health` répond `503`, sans arrêter `server`.
- [x] `GET /catalog` renvoie les 9 produits d'exemple, sans être connecté (`CMD-8`).
- [x] Un article ou une variante désactivé n'apparaît pas (`CAT-8`).
- [x] Un article sans variante active n'apparaît pas (`CAT-4`).
- [x] Une catégorie sans article visible n'apparaît pas (`CAT-12`).
- [x] Les catégories suivent l'ordre choisi, puis les articles et les variantes l'ordre alphabétique français (`CAT-11`).
- [x] Avec un seuil de 5 kg, 5 kg en stock donne « disponible », sans aucune quantité dans la réponse (`CAT-10`).
- [x] Avec un seuil de 5 kg, 4,1 kg en stock donne « stock bas », avec 4 kg restants (`CAT-10`).
- [x] 200 g en stock donne « épuisé », et la variante reste dans la réponse (`CAT-9`, `STK-8`).
- [x] Une page d'une autre origine que `store` et `admin` ne peut pas lire la réponse (`AUT-11`).
- [x] Une adresse inconnue répond `404` et une erreur interne `500`, avec le format commun et sans détail technique (`DT-26`).
- [x] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune. Comme pour T01, cette tâche garde le statut « Verified » après la fusion, jusqu'à l'hébergement de `server` (`Q-1`).

## Vérification

Faite le 2027-01-01, dans un environnement Docker neuf, séparé de celui de développement.

| Contrôle | Résultat |
| --- | --- |
| Relecture de toutes les différences avec `main` | Un problème corrigé, décrit ci-dessous |
| Lint, types et 62 tests de `server`, configuration Docker Compose | Réussis |
| Démarrage avec Docker, avec un mot de passe plein de caractères spéciaux | `GET /health` répond `200` |
| PostgreSQL arrêté, puis relancé | `503`, `server` reste actif, puis `200` sans intervention |
| `GET /catalog` après des changements faits directement dans la base | Éléments visibles, ordre et disponibilités conformes aux règles |
| Adresse inconnue et table absente | `404` et `500`, sans détail technique |
| Lecture depuis un navigateur | Possible depuis `store` et `admin`, bloquée depuis une autre origine |

**Problème corrigé** : si `DATABASE_URL` était mal écrite, par exemple avec un `#` non encodé, l'erreur affichait toute l'adresse, donc le mot de passe. `server` refuse maintenant de démarrer avec un message clair qui ne la contient pas, et un test le vérifie.

**Contrôlé après le push** : toutes les vérifications GitHub Actions réussissent dans la [pull request](https://github.com/anisDev/butcher-shop/pull/2).

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit, questions métier tranchées (`CAT-10`, `CAT-11`, `CAT-12`) |
| 2027-01-01 | In progress | Développement commencé sur la branche `t02-creer-l-api-du-catalogue`, à partir de celle de T01 |
| 2027-01-01 | Implemented | `GET /catalog` et `GET /health`, 60 tests au total dans `server` |
| 2027-01-01 | Verified | Tous les critères réussissent, y compris dans GitHub Actions |
| 2027-01-01 | Verified | Fusionnée dans `main` avec la [pull request](https://github.com/anisDev/butcher-shop/pull/2), en attente d'hébergement de `server` (T03). `store` et `admin` contrôlés en ligne |
| 2027-01-02 | Published | `server` en ligne sur Render. Les 9 produits sont lus depuis les deux sites |
