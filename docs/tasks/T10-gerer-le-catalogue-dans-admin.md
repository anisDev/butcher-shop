# T10 : Gérer le catalogue dans admin

## Que construisons-nous ?

L'administrateur ajoute, modifie, désactive et classe les catégories, les articles et les variantes.

## Quel est le problème ?

Le catalogue vient des données d'exemple. Le changer demande d'écrire dans la base à la main.

## Pourquoi est-ce un problème ?

- Les prix de la viande changent souvent.
- Un article qui n'est plus vendu doit disparaître de `store` (`CAT-8`).

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Endpoints de gestion du catalogue |
| `store` | Non | |
| `admin` | Oui | Pages du catalogue |

**Dépend de** : [T08](T08-gerer-les-commandes-dans-admin.md).

**Non inclus** : les photos des articles et les changements de stock (T11).

**Règles appliquées** :

- Métier : `CAT-1` à `CAT-8`, `CAT-11`, `CAT-12`, `STK-7`, `USR-4`
- Technique : `AUT-8`, `AUT-12`, `DT-13`, `DT-16`, `DT-18`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment classer les catégories ? | Des boutons « Monter » et « Descendre » | Fonctionne au clavier et sur mobile, sans bibliothèque |
| Comment créer un article ? | L'article et sa première variante dans le même formulaire, avec « Standard » proposé | Un article visible a toujours une variante (`CAT-4`) |
| Et la dernière variante active d'un article ? | On peut la désactiver, et `admin` prévient que l'article ne sera plus visible | `CAT-4`, `CAT-8` |
| Comment saisir un prix ? | En euros avec une virgule, converti en centimes | Habitude française, et pas d'erreur d'arrondi (`DT-13`) |
| Quel stock pour une nouvelle variante ? | Zéro | Le stock ne change que par un mouvement (`STK-3`) |

## Étapes

- [ ] 1. Créer le service et les endpoints de gestion, avec les noms déjà utilisés refusés clairement.
- [ ] 2. Créer la page du catalogue, avec les éléments désactivés visibles et signalés.
- [ ] 3. Créer les formulaires des catégories, des articles et des variantes.
- [ ] 4. Ajouter la désactivation et la réactivation, avec leurs conséquences expliquées.
- [ ] 5. Ajouter le classement des catégories.
- [ ] 6. Tester les règles et les formulaires.

## Critères de fin

- [ ] Un prix modifié dans `admin` apparaît dans `store` après un rechargement.
- [ ] Changer le prix d'une variante ne change ni les autres, ni les anciennes commandes (`CAT-5`, `CMD-5`).
- [ ] Un prix de zéro, négatif ou non numérique est refusé, avec un message (`CAT-6`).
- [ ] Un article désactivé disparaît de `store` et reste dans `admin` (`CAT-8`).
- [ ] Désactiver tous les articles d'une catégorie la cache dans `store` (`CAT-12`).
- [ ] L'ordre choisi dans `admin` est celui de `store` (`CAT-11`).
- [ ] Aucun bouton ne supprime définitivement un élément (`CAT-7`).
- [ ] Un nom déjà utilisé est refusé, et la saisie n'est pas perdue.
- [ ] Un client reçoit `403` sur tous ces endpoints (`USR-4`).
- [ ] Les états de chargement, vide, erreur et réveil de `server` sont affichés.
- [ ] Tout fonctionne à 375, 768 et 1280 px, et au clavier, sans erreur dans la console.
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
