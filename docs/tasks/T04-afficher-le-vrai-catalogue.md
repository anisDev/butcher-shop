# T04 : Afficher le vrai catalogue dans store

## Que construisons-nous ?

`store` affiche les produits de la base : catégories, variantes, prix et disponibilité. Le panier est conservé quand on recharge la page. Le site passe aussi à la structure en pages avec React Router.

## Quel est le problème ?

`store` affiche 9 produits écrits dans son code, et toute la page est dans un seul composant.

## Pourquoi est-ce un problème ?

- Un prix ou un stock changé dans la base ne se voit pas.
- Un client peut ajouter une viande épuisée.
- Sans pages séparées, on ne peut ajouter ni compte, ni commande.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Non | |
| `store` | Oui | React Router, page du catalogue, panier, appels à `/api` |
| `admin` | Non | |

**Dépend de** : [T03](T03-mettre-server-en-ligne.md).

**Non inclus** : la commande, qui reste simulée jusqu'à T09, et les comptes (T06).

**Règles appliquées** :

- Métier : `VIS-5`, `CAT-1`, `CAT-2`, `CAT-8`, `CAT-9`, `CAT-10`, `CAT-11`, `CAT-12`, `CMD-2`, `CMD-3`, `CMD-8`
- Technique : `DT-16`, `DT-17`, `DT-21`, `DT-28`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Où garder le panier ? | Dans un contexte React, enregistré dans le navigateur | Il doit survivre au rechargement et à la connexion, sans compte |
| Que garde le panier ? | L'identifiant de la variante et le poids, jamais le prix | Le prix affiché vient toujours du catalogue actuel |
| Que faire si une variante du panier disparaît ou s'épuise ? | Elle reste visible avec un message, ne compte pas dans le total et bloque la commande | Le client comprend ce qui a changé |
| Comment choisir une variante ? | Une liste de choix sur l'article, cachée s'il n'y a que « Standard » | L'écran reste simple pour la plupart des articles |
| Que voit-on pendant le réveil de `server` ? | « Le serveur démarre, cela peut prendre une minute », avec de nouveaux essais automatiques pendant 90 secondes | Limite connue de l'hébergement gratuit (`DT-27`) |
| Quand afficher ce message ? | Après 3 secondes d'attente | Le Worker peut attendre 20 secondes avant de répondre que `server` démarre |
| Que faire si le panier dépasse le stock restant ? | La ligne reste avec « Il ne reste que 2 kg » et un bouton pour prendre ce poids. Elle ne compte pas dans le total et bloque la commande | Même règle que pour une variante épuisée |
| Quel nom afficher pour une variante disparue ? | « Viande retirée du catalogue » | Le panier ne garde que l'identifiant et le poids |
| Comment écrire le filtre dans l'adresse ? | `?categorie=1`, avec l'identifiant. Une catégorie inconnue affiche tout | Renommer une catégorie ne casse pas un lien partagé |
| Comment tester les pages ? | Testing Library et jsdom, avec les vraies routes et un faux `server` | On teste ce que le client voit, et cela reste rapide |

## Étapes

- [x] 1. Installer React Router et Vitest, puis créer `router.tsx` et la mise en page commune.
- [x] 2. Créer `api/` : appels, format d'erreur commun et réveil de `server`.
- [x] 3. Créer la page du catalogue, chargée par son `loader`, et y déplacer les composants existants.
- [x] 4. Afficher les variantes et la disponibilité, et placer le filtre par catégorie dans l'adresse.
- [x] 5. Créer le contexte du panier et son enregistrement dans le navigateur.
- [x] 6. Limiter le poids au stock restant quand il est connu.
- [x] 7. Afficher clairement que la boucherie est fictive.
- [x] 8. Créer la page « introuvable » et la page d'erreur.
- [x] 9. Supprimer `data/products.ts`, tester les composants et ajouter les tests à GitHub Actions.

## Critères de fin

### Avant la fusion

- [x] Un prix modifié dans la base apparaît dans `store` après un rechargement.
- [x] Une variante épuisée est visible, mais ne peut pas être ajoutée (`CAT-9`).
- [x] Une variante en stock bas affiche « Il reste 4 kg », et on ne peut pas en choisir plus (`CAT-10`).
- [x] 500 g à 15,90 € le kilo affichent 7,95 € (`CMD-3`).
- [x] Le panier et le filtre sont conservés après un rechargement.
- [x] Les états de chargement, réveil, catalogue vide et erreur sont affichés, avec un bouton « Réessayer ».
- [x] La mention de boucherie fictive est visible sans défiler (`VIS-5`).
- [x] Tout fonctionne à 375, 768 et 1280 px, et au clavier, sans erreur dans la console.

### En ligne

Ces critères demandent la pull request et la fusion. Ils sont contrôlés par `finalize-task`.

- [x] Le catalogue affiché dans `store` vient de la base de production.
- [x] Une adresse interne ouverte directement fonctionne en ligne.
- [x] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Faite le 2027-01-02, sur la version construite de `store`, avec son Worker et une base PostgreSQL temporaire.

**Contrôles**

- Relecture de toutes les différences avec `main`, lint, types, 56 tests, build, simulation du déploiement et configuration Docker Compose.
- Dans la base temporaire : prix modifié, stock bas, stock épuisé, deux variantes, catalogue vide. Chaque changement apparaît après un rechargement.
- `server` arrêté puis relancé : message de démarrage, page d'erreur après 90 secondes, puis « Réessayer ».
- Deux onglets ouverts en même temps : 31 clics rapides, et le même panier dans les deux.
- Parcours au clavier, et captures à 375, 768 et 1280 px. Aucune erreur dans la console quand `server` répond. Pendant sa panne, le navigateur y note chaque réponse `503`.

**Problèmes trouvés et corrigés**, avec un test pour chacun

- Un second onglet pouvait réenregistrer un panier dépassé et effacer un ajout.
- Cliquer sur le filtre déjà actif relisait le catalogue. Si `server` ne répondait plus, l'erreur remplaçait la page.
- Une page rétablie par le bouton retour du navigateur gardait un ancien panier.

**Contrôlé en ligne le 2027-01-02** : `store` affiche les 9 produits de la base de production et une adresse interne ouverte directement fonctionne. Le panier et le filtre sont conservés après un rechargement. L'affichage est correct sur ordinateur et à 375 px, sans erreur dans la console. Toutes les vérifications GitHub Actions ont réussi.

**Non contrôlé** : un lecteur d'écran et un vrai téléphone. Le retour du navigateur est vérifié par un test automatique, pas dans un vrai navigateur.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
| 2027-01-02 | In progress | Développement commencé sur la branche `t04-afficher-le-vrai-catalogue` |
| 2027-01-02 | Implemented | Pages, panier et 38 nouveaux tests. Contrôlé dans un navigateur avec une copie de `server` et de la base |
| 2027-01-02 | Verified | Trois problèmes trouvés et corrigés. Restent les critères « En ligne » |
| 2027-01-02 | Published | En ligne et contrôlé ([pull request](https://github.com/anisDev/butcher-shop/pull/4)) |
