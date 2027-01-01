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

## Étapes

- [ ] 1. **Responsable du projet** : créer un compte Neon et une base PostgreSQL 19 à Francfort, puis un compte Render, sans carte bancaire.
- [ ] 2. Remplacer dans `server` la liste d'origines de T02 (`ALLOWED_ORIGINS`) par le contrôle du secret partagé, avec ses tests.
- [ ] 3. Compléter `GET /health` avec la version du code et le contrôle des migrations.
- [ ] 4. Créer le Worker qui relaie `/api/…` dans `store` et dans `admin`, avec l'adresse IP du visiteur pour la limite d'essais de T05.
- [ ] 5. Configurer le même relais dans Vite pour le développement.
- [ ] 6. Écrire la configuration de Render dans le dépôt, sans secret.
- [ ] 7. Ajouter le déploiement de `server` à GitHub Actions.
- [ ] 8. **Responsable du projet** : enregistrer les secrets dans Render, Cloudflare et GitHub, avec les commandes préparées.
- [ ] 9. **Responsable du projet** : appliquer les migrations et les données d'exemple à la base de production, avec les commandes préparées.
- [ ] 10. Ajouter `server` et la base au skill `finalize-task` : migrations appliquées, déploiement terminé, `GET /health` correct.
- [ ] 11. Écrire dans le `README.md` comment déployer, appliquer une migration et revenir en arrière.

## Critères de fin

- [ ] `/api/health` répond `200` depuis les adresses publiques de `store` et de `admin`.
- [ ] `/api/catalog` renvoie les 9 produits depuis ces deux adresses.
- [ ] Une requête directe vers l'adresse de Render, sans le secret, reçoit `403` (`AUT-11`).
- [ ] Une adresse `/api/…` inconnue renvoie l'erreur JSON commune, et non la page du site.
- [ ] Quand `server` est arrêté, le site reçoit `503` avec le code `server_starting`.
- [ ] Avec une migration manquante, `GET /health` répond `503`, et l'ancienne version reste en ligne.
- [ ] Avec une base plus récente que son code, `server` démarre et répond normalement (`DT-31`).
- [ ] Un échec de lint, de types ou de tests empêche tout déploiement.
- [ ] Aucun secret n'apparaît dans le dépôt ni dans les journaux de GitHub Actions.
- [ ] Après le contrôle en ligne, T01, T02 et T03 passent à « Published ».
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
