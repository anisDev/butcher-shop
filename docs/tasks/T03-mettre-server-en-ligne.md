# T03 : Mettre server et la base en ligne

## Que construisons-nous ?

`server` et PostgreSQL sur Internet, gratuitement. `store` et `admin` peuvent leur parler avec les adresses `/api/…`, mais leurs pages ne changent pas encore.

## Quel est le problème ?

`server` et la base fonctionnent uniquement sur la machine de développement.

## Pourquoi est-ce un problème ?

- Aucun client ne peut voir les vrais produits ni commander.
- Chaque fusion met `store` et `admin` en ligne : ils seraient cassés s'ils utilisaient un `server` absent.
- T01 et T02 ne peuvent pas passer à « Published ».

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Secret partagé, contrôle des migrations, version en ligne |
| `store` | Oui | Worker qui relaie `/api/…` |
| `admin` | Oui | Worker qui relaie `/api/…` |

**Dépend de** : [T02](T02-creer-l-api-du-catalogue.md), fusionnée dans `main`.

**Non inclus** : l'affichage des données dans `store` et `admin` (T04 et T08), et un nom de domaine personnalisé.

**Règles appliquées** :

- Métier : `VIS-3`, `VIS-5`
- Technique : `AUT-11`, `DT-7`, `DT-8`, `DT-9`, `DT-27`, `DT-28`, `DT-30`, `DT-31`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment `server` reconnaît-il les sites ? | Un secret envoyé par les Workers dans un en-tête. Sans lui, `server` répond `403`, sauf pour `GET /health` | `AUT-11` |
| Que répond le Worker quand `server` redémarre ? | `503` avec le code `server_starting`, si `server` ne répond pas en JSON | Render peut renvoyer sa propre page d'attente, que les sites ne sauraient pas lire |
| Comment déployer `server` ? | GitHub Actions appelle l'adresse de déploiement de Render après les vérifications, puis attend que la nouvelle version réponde | Même règle que les sites : rien n'est en ligne si un contrôle échoue (`DT-8`) |
| Dans quel ordre déployer ? | `server`, puis `store` et `admin` | Un site n'appelle jamais un endpoint qui n'existe pas encore |
| Comment voir une migration oubliée ? | `GET /health` vérifie que la dernière migration connue du code est appliquée. Une base plus récente est acceptée | `DT-30`, `DT-31`. La base est migrée avant la mise en ligne, et l'ancienne version doit continuer à fonctionner |
| Quelles données en production ? | Les mêmes données d'exemple qu'en développement | La boucherie est fictive (`VIS-5`) |
| Comment le secret arrive-t-il dans les Workers ? | Render le crée, GitHub Actions le transmet à chaque déploiement | Une seule copie manuelle. Un secret absent arrête le déploiement |
| Quand créer le service Render ? | Après la fusion, car Render lit `render.yaml` dans `main`. Le premier job « Déployer server » échoue donc, puis il est relancé | Les sites gardent leur version précédente entre-temps |
| Quelles migrations contrôler ? | Toutes celles du code, par leur empreinte, et pas seulement la dernière | Aussi simple, et un trou est détecté |
| Combien de temps le Worker attend-il ? | 20 secondes | Une page bloquée une minute semble cassée. Le navigateur peut réessayer |
| Un relais commun aux deux sites ? | Non, le même fichier dans chaque application | Même règle que les composants ([structure du code](../technique/structure-du-code.md#où-placer-un-composant-)) |
| D'où part la branche ? | De celle de T02, avec le planning, car ni l'un ni l'autre n'est encore dans `main` | À rejouer sur `main` après leur fusion |

## Étapes

- [x] 1. **Responsable du projet** : créer un compte Neon et une base PostgreSQL 19 à Francfort, puis un compte Render, sans carte bancaire.
- [x] 2. Remplacer dans `server` la liste d'origines de T02 (`ALLOWED_ORIGINS`) par le contrôle du secret partagé, avec ses tests.
- [x] 3. Compléter `GET /health` avec la version du code et le contrôle des migrations.
- [x] 4. Créer le Worker qui relaie `/api/…` dans `store` et dans `admin`, avec l'adresse IP du visiteur pour la limite d'essais de T05.
- [x] 5. Configurer le même relais dans Vite pour le développement.
- [x] 6. Écrire la configuration de Render dans le dépôt, sans secret.
- [x] 7. Ajouter le déploiement de `server` à GitHub Actions.
- [x] 8. **Responsable du projet** : enregistrer les secrets dans Render et GitHub, avec les [commandes préparées](../../README.md#première-mise-en-ligne). GitHub Actions les transmet à Cloudflare.
- [x] 9. **Responsable du projet** : appliquer les migrations et les données d'exemple à la base de production, avec les [commandes préparées](../../README.md#appliquer-une-migration-en-production).
- [x] 10. Ajouter `server` et la base au skill `finalize-task` : migrations appliquées, déploiement terminé, `GET /health` correct.
- [x] 11. Écrire dans le `README.md` comment déployer, appliquer une migration et revenir en arrière.

## Critères de fin

### Avant la fusion

- [x] Une adresse `/api/…` inconnue renvoie l'erreur JSON commune, et non la page du site.
- [x] Quand `server` est arrêté, le site reçoit `503` avec le code `server_starting`.
- [x] Avec une migration manquante, `GET /health` répond `503`.
- [x] Avec une base plus récente que son code, `server` démarre et répond normalement (`DT-31`).
- [x] Un échec de lint, de types ou de tests empêche tout déploiement.
- [x] Le lint, les types et les tests réussissent dans GitHub Actions.

### En ligne

Ces critères demandent les comptes et la fusion. Ils sont contrôlés par `finalize-task`.

- [x] `/api/health` répond `200` depuis les adresses publiques de `store` et de `admin`.
- [x] `/api/catalog` renvoie les 9 produits depuis ces deux adresses.
- [x] Une requête directe vers l'adresse de Render, sans le secret, reçoit `403` (`AUT-11`).
- [ ] Quand la nouvelle version de `server` ne répond pas `200`, l'ancienne reste en ligne. **Non testé**, accepté par le responsable du projet d'après la documentation de Render.
- [x] Aucun secret n'apparaît dans le dépôt ni dans les journaux de GitHub Actions.
- [x] Après le contrôle en ligne, T01, T02 et T03 passent à « Published ».

## Questions ouvertes

Aucune.

## Vérification

Faite le 2027-01-01, sur la branche, avant la création des comptes Neon et Render.

| Contrôle | Résultat |
| --- | --- |
| Relecture du code | Un problème de sécurité mineur, corrigé (voir plus bas) |
| Lint, types, build et `docker-compose.yml` | Réussis |
| Tests | 93 réussis : 65 dans `server`, 14 dans `store`, 14 dans `admin` |
| Simulation de la production : base neuve, `server` avec Node.js 26 et vrais Workers en local | 9 produits depuis chaque site. `403` sans le secret |
| Adresse `/api/…` inconnue | Erreur JSON `not_found`, même ouverte comme une page |
| `server` arrêté, ou plus de 20 secondes sans réponse | `503` et `server_starting` |
| Migration manquante, puis base plus récente que le code | `503` et `migration_missing`, puis `200` |
| Script de déploiement, avec un faux Render (pendant le développement) | S'arrête si Render refuse, si un secret manque ou si l'ancienne version reste en ligne |
| Secrets | Aucun dans le dépôt ni dans les journaux de `server` et des Workers |
| Interface à 375, 768 et 1280 px | Pages inchangées, rien ne déborde, aucune erreur dans la console |

**Problème corrigé** : en développement, un appareil du réseau local pouvait appeler `server` en passant par `store` ou `admin`. Leurs ports sont maintenant limités à la machine, comme ceux de `server` et de la base.

**Contrôlé après le push** : toutes les vérifications GitHub Actions réussissent dans la [pull request](https://github.com/anisDev/butcher-shop/pull/3). Le blocage d'un déploiement est vérifié en lisant les dépendances des jobs (`needs`), sans provoquer de véritable échec : chaque déploiement attend la réussite des jobs précédents.

**Contrôlé en ligne le 2027-01-02**, depuis les adresses publiques de `store` et de `admin` :

- `/api/health` répond `200` avec le commit fusionné, et `/api/catalog` renvoie les 9 produits ;
- une adresse `/api/…` inconnue renvoie l'erreur JSON commune ;
- un appel direct à Render reçoit `403`, sans secret comme avec un mauvais secret ;
- les deux sites s'affichent correctement sur ordinateur et à 375 px, sans erreur dans la console ;
- les secrets sont masqués dans les journaux de GitHub Actions.

**Pas contrôlé** : le maintien de l'ancienne version quand la nouvelle ne répond pas `200`. Render le décrit dans [sa documentation](https://render.com/docs/health-checks), mais le vérifier demande de déployer volontairement une version en panne.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
| 2027-01-01 | In progress | Développement commencé |
| 2027-01-01 | Implemented | Code et configuration prêts. Les étapes 1, 8 et 9 attendent le responsable du projet |
| 2027-01-01 | Implemented | Vérification faite. Il reste les critères qui demandent GitHub et les comptes |
| 2027-01-01 | Verified | Critères d'avant la fusion réussis, y compris dans GitHub Actions. Branche replacée sur `main` après la fusion de T02 |
| 2027-01-01 | Verified | Fusionnée dans `main` avec la [pull request](https://github.com/anisDev/butcher-shop/pull/3). Le job « Déployer server » a échoué comme prévu et les sites gardent leur version. Il reste les étapes 1, 8 et 9, puis les critères « En ligne » |
| 2027-01-02 | Verified | `server`, la base et les deux sites sont en ligne et contrôlés. Un seul critère n'est pas testé |
| 2027-01-02 | Published | Le responsable du projet accepte le critère non testé |
