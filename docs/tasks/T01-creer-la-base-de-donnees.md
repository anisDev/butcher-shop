# T01 : Créer la base de données

## Que construisons-nous ?

Les 8 tables de l'[ERD](../technique/base-de-donnees.md) dans PostgreSQL : catalogue, commandes, stock et utilisateurs. Elles sont créées avec Prisma, protégées par des contraintes et remplies avec des données d'exemple.

## Quel est le problème ?

`store` et `admin` utilisent chacun leurs propres données, écrites dans le code. PostgreSQL est prêt, mais ne contient aucune table.

## Pourquoi est-ce un problème ?

- Un prix changé dans `admin` n'apparaît pas dans `store`.
- Une commande passée dans `store` n'arrive jamais dans `admin`.
- Tout est perdu quand on recharge la page.

La connexion, les commandes, le stock et les statistiques ont tous besoin de ces tables. C'est donc la première tâche.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Projet TypeScript, schéma Prisma, migration, données d'exemple, tests |
| `store` | Non | |
| `admin` | Non | |

**Dépend de** : aucune.

**Non inclus** : les endpoints, l'inscription et la connexion, les calculs et les étapes des commandes, le branchement de `store` et de `admin`.

**Règles appliquées** :

- Métier : `CAT-2`, `CAT-6`, `CAT-7`, `CAT-11`, `CMD-2`, `CMD-6`, `CMD-10`, `STK-3`, `STK-4`, `STA-3`, `USR-3`, `USR-8`
- Technique : `DT-4`, `DT-5`, `DT-9`, `DT-13`, `DT-14`, `DT-18`, `DT-19`, `DT-21`, `DT-23`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Quel outil pour les tables et les migrations ? | Prisma ORM 8 | `DT-19` |
| Comment écrire les contraintes ? | Dans le schéma Prisma, avec `@@check` et `enum` | Tout reste au même endroit, sans SQL séparé |
| Comment nommer les modèles ? | Au singulier en TypeScript (`OrderItem`), reliés aux tables de l'ERD (`order_items`) | Chaque langage garde ses habitudes |
| Comment tester sans toucher aux données de développement ? | Une base de test séparée, sur le même PostgreSQL | Les tests peuvent tout effacer sans risque |
| Qui est l'auteur du stock d'exemple ? | Un administrateur fictif, sans mot de passe utilisable | Chaque mouvement a un auteur, mais personne ne peut se connecter avec ce compte |
| Prisma 8 fonctionne-t-il avec PostgreSQL 19 ? | Oui : essai réussi avec Prisma 8.0.2, Node.js 26.15.1 et PostgreSQL 19.0 | Migration, contraintes, transactions et vérification du schéma contrôlées sur une table d'essai |
| Comment tester les contraintes ? | En SQL, sans passer par Prisma | La base doit refuser une erreur même si le code de `server` se trompe |
| Où mettre la connexion Prisma ? | Dans une fonction `createDb(adresse)` | Les tests, les données d'exemple et `server` choisissent chacun leur base |
| Que faire des failles signalées dans les outils de Prisma ? | Imposer les versions corrigées de `tar` et de `glob` avec `overrides` | Elles viennent d'outils de déploiement que le projet n'utilise pas. À retirer quand Prisma les aura mis à jour |
| Faut-il créer les dossiers `routes` et `services` maintenant ? | Non, seulement `prisma/` et `db/` | Ils seront créés quand ils auront un contenu |

## Étapes

- [x] 1. Initialiser `server/` en TypeScript, avec le même lint que `store` et `admin`.
- [x] 2. Vérifier que Prisma 8 fonctionne avec PostgreSQL 19 et Node.js 26, avec une table d'essai. En cas d'échec, s'arrêter et proposer une solution.
- [x] 3. Ajouter l'adresse de la base de données dans `.env.example`.
- [x] 4. Décrire le catalogue dans le schéma : `categories`, `products`, `variants`.
- [x] 5. Décrire les utilisateurs : `users`, `sessions`.
- [x] 6. Décrire les commandes et le stock : `orders`, `order_items`, `stock_movements`.
- [x] 7. Créer la première migration, la relire et l'appliquer à la base de développement.
- [x] 8. Ajouter les données d'exemple : les 9 produits actuels de `store`, avec une variante « Standard », les stocks actuels de `admin` créés par des mouvements, et l'ordre actuel des catégories.
- [x] 9. Écrire les tests des contraintes.
- [x] 10. Ajouter `server` aux vérifications de GitHub Actions, avec un PostgreSQL temporaire.
- [x] 11. Expliquer les commandes dans le `README.md`.

## Critères de fin

- [ ] Une seule commande crée les 8 tables dans une base vide.
- [ ] Les tables correspondent à l'ERD.
- [ ] Un prix de zéro ou négatif est refusé (`CAT-6`).
- [ ] Un stock négatif est refusé (`STK-4`).
- [ ] Un poids de zéro ou négatif est refusé (`CMD-2`).
- [ ] La même variante deux fois dans une commande est refusée (`CMD-6`).
- [ ] Une adresse e-mail déjà utilisée ou contenant des majuscules est refusée (`USR-8`).
- [ ] Un statut, un rôle ou une raison inconnus sont refusés (`CMD-10`, `USR-3`, `STK-3`).
- [ ] Une commande « Retirée » sans date de retrait est refusée (`STA-3`).
- [ ] Une variante déjà commandée ne peut pas être supprimée (`CAT-7`).
- [ ] Dans les données d'exemple, chaque stock est égal à la somme de ses mouvements (`STK-3`).
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune. La mise en ligne attend l'hébergement de PostgreSQL (`Q-1`) : d'ici là, cette tâche peut être fusionnée dans `main`, mais garde le statut « Verified ».

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
| 2027-01-01 | To do | Planning réécrit avec le nouveau modèle et Prisma |
| 2027-01-01 | To do | Ajout de l'ordre des catégories (`CAT-11`), décidé pendant le planning de T02 |
| 2027-01-01 | In progress | Développement commencé sur la branche `t01-creer-la-base-de-donnees` |
| 2027-01-01 | Implemented | 8 tables, 1 migration, données d'exemple et 22 tests |
