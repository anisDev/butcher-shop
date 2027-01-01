# T07 : Créer l'API des commandes

## Que construisons-nous ?

Les endpoints pour passer une commande, voir ses commandes et en annuler une. Le stock baisse et remonte automatiquement.

## Quel est le problème ?

La commande de `store` est simulée : rien n'est enregistré.

## Pourquoi est-ce un problème ?

- C'est le but du projet : sans commande, la boucherie ne vend rien.
- Deux clients ne doivent jamais pouvoir acheter la même viande (`STK-4`).

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Migration, service et endpoints des commandes, jours de retrait |
| `store` | Non | |
| `admin` | Non | |

**Dépend de** : [T05](T05-creer-l-api-des-comptes.md).

**Non inclus** : les écrans de `store` (T09) et la gestion par l'administrateur (T08).

**Règles appliquées** :

- Métier : `CMD-2` à `CMD-8`, `CMD-10`, `CMD-11`, `CMD-12`, `STK-3`, `STK-4`, `STK-5`, `STK-6`, `USR-9`
- Technique : `AUT-8`, `DT-13`, `DT-18`, `DT-26`, `DT-31`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment éviter de vendre deux fois la même viande ? | Le stock baisse avec une seule requête, qui exige un stock suffisant, dans la transaction de la commande | PostgreSQL règle lui-même les demandes simultanées |
| Comment éviter un blocage entre deux commandes ? | Modifier les variantes toujours dans le même ordre | Deux paniers avec les mêmes viandes ne s'attendent pas l'un l'autre |
| Comment éviter une commande en double ? | `store` envoie une clé unique par commande. La même clé renvoie la commande déjà créée | Un double clic ou une connexion coupée est probable, surtout pendant le réveil de `server` |
| Que dit un refus ? | La liste des lignes concernées et la raison : épuisée, stock insuffisant, désactivée ou prix changé | `store` peut expliquer quoi corriger |
| Qui calcule les jours de retrait ? | `server`, avec `GET /pickup-days`. Le même calcul contrôle la commande | La règle n'est écrite qu'une fois (`VIS-3`) |

## Étapes

- [ ] 1. Ajouter `orders.pickup_date` et `orders.request_key` avec une migration, puis mettre à jour l'ERD.
- [ ] 2. Créer le calcul des jours de retrait, à l'heure de Paris.
- [ ] 3. Créer les repositories des commandes et du stock.
- [ ] 4. Créer le service : contrôle du panier, calcul du total, baisse du stock et mouvements, dans une transaction.
- [ ] 5. Créer l'annulation par le client, avec le retour en stock.
- [ ] 6. Créer les routes et décrire leur format dans [API](../technique/api.md).
- [ ] 7. Tester chaque règle, puis les commandes simultanées sur un vrai PostgreSQL.
- [ ] 8. **Responsable du projet** : appliquer la migration en production.

## Critères de fin

- [ ] Une commande valide est enregistrée, et le stock baisse avec un mouvement par ligne (`STK-3`, `STK-5`).
- [ ] S'il reste 1 kg et que deux clients commandent 1 kg en même temps, une seule commande est acceptée (`STK-4`).
- [ ] Si une seule ligne manque, aucune commande n'est créée et aucun stock ne change (`CMD-7`).
- [ ] Un total différent de celui calculé par `server` est refusé, avec le nouveau total (`CMD-4`).
- [ ] Un poids de 300 g, un panier vide ou deux lignes pour une variante sont refusés (`CMD-2`, `CMD-6`).
- [ ] Envoyer deux fois la même commande n'en crée qu'une.
- [ ] Un vendredi, les jours proposés sont samedi, puis du mardi au vendredi. Le jour même, dimanche et lundi sont refusés (`CMD-12`).
- [ ] Annuler une commande « À préparer » remet le stock. Une commande « Prête » ne peut pas être annulée par le client (`CMD-11`, `STK-6`).
- [ ] La commande d'un autre client répond `404` (`USR-9`).
- [ ] Un changement de prix ne modifie pas une ancienne commande (`CMD-5`).
- [ ] Un visiteur reçoit `401`, et un administrateur `403`, quand il essaie de commander.
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
