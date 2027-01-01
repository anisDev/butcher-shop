# T11 : Gérer le stock dans admin

## Que construisons-nous ?

L'administrateur enregistre les réceptions, les pertes et les corrections, consulte l'historique et voit ce qu'il faut réapprovisionner.

## Quel est le problème ?

Le stock baisse avec les commandes, mais rien ne permet de l'augmenter depuis `admin`.

## Pourquoi est-ce un problème ?

- Après quelques commandes, tout serait épuisé et plus personne ne pourrait commander.
- Sans historique, une erreur de stock est impossible à expliquer.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Endpoints des mouvements de stock |
| `store` | Non | |
| `admin` | Oui | Page du stock et historique |

**Dépend de** : [T10](T10-gerer-le-catalogue-dans-admin.md).

**Non inclus** : les fournisseurs, les dates limites de consommation et les numéros de lot.

**Règles appliquées** :

- Métier : `STK-1`, `STK-2`, `STK-3`, `STK-4`, `STK-6`, `STK-7`, `STK-8`, `USR-4`
- Technique : `AUT-8`, `DT-13`, `DT-16`, `DT-18`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment saisir une correction ? | L'administrateur donne le poids compté, et `server` calcule la différence | Plus naturel après un inventaire, et moins d'erreurs de signe |
| Et si le stock a changé pendant la saisie ? | Le calcul se fait dans la transaction, avec le stock du moment | Une commande peut arriver pendant l'inventaire |
| Dans quelle unité ? | En kilos à l'écran, en grammes dans la base | `DT-13` |
| Que montrer d'abord ? | Les variantes épuisées, puis celles en stock bas | C'est ce qui demande une action |

## Étapes

- [ ] 1. Créer le service et les endpoints des mouvements, en réutilisant le repository du stock de T07.
- [ ] 2. Créer la page du stock, avec l'état de chaque variante et le filtre « À réapprovisionner ».
- [ ] 3. Créer les formulaires de réception, de perte et de correction.
- [ ] 4. Créer l'historique d'une variante : date, raison, quantité, auteur et commande liée.
- [ ] 5. Permettre de changer le seuil d'alerte.
- [ ] 6. Tester les règles, dont une commande et une perte simultanées.

## Critères de fin

- [ ] Une réception de 10 kg augmente le stock et apparaît dans l'historique avec son auteur (`STK-3`).
- [ ] Une perte plus grande que le stock est refusée (`STK-4`).
- [ ] Compter 7,5 kg quand la base indique 8 kg crée une correction de −500 g.
- [ ] Après chaque action, le stock est égal à la somme des mouvements (`STK-3`).
- [ ] Avec un seuil de 5 kg, 4,75 kg est en « Stock bas », mais pas 5 kg (`STK-7`).
- [ ] Une variante épuisée redevient disponible dans `store` après une réception.
- [ ] Aucun mouvement ne peut être modifié ni supprimé (`STK-3`).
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
