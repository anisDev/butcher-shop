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

## Étapes

- [ ] 1. Installer React Router et Vitest, puis créer `router.tsx` et la mise en page commune.
- [ ] 2. Créer `api/` : appels, format d'erreur commun et réveil de `server`.
- [ ] 3. Créer la page du catalogue, chargée par son `loader`, et y déplacer les composants existants.
- [ ] 4. Afficher les variantes et la disponibilité, et placer le filtre par catégorie dans l'adresse.
- [ ] 5. Créer le contexte du panier et son enregistrement dans le navigateur.
- [ ] 6. Limiter le poids au stock restant quand il est connu.
- [ ] 7. Afficher clairement que la boucherie est fictive.
- [ ] 8. Créer la page « introuvable » et la page d'erreur.
- [ ] 9. Supprimer `data/products.ts`, tester les composants et ajouter les tests à GitHub Actions.

## Critères de fin

- [ ] Un prix modifié dans la base apparaît dans `store` après un rechargement.
- [ ] Une variante épuisée est visible, mais ne peut pas être ajoutée (`CAT-9`).
- [ ] Une variante en stock bas affiche « Il reste 4 kg », et on ne peut pas en choisir plus (`CAT-10`).
- [ ] 500 g à 15,90 € le kilo affichent 7,95 € (`CMD-3`).
- [ ] Le panier et le filtre sont conservés après un rechargement.
- [ ] Les états de chargement, réveil, catalogue vide et erreur sont affichés, avec un bouton « Réessayer ».
- [ ] La mention de boucherie fictive est visible sans défiler (`VIS-5`).
- [ ] Tout fonctionne à 375, 768 et 1280 px, et au clavier, sans erreur dans la console.
- [ ] Une adresse interne ouverte directement fonctionne en ligne.
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
