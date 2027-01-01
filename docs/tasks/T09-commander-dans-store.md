# T09 : Commander et suivre ses commandes dans store

## Que construisons-nous ?

Le client valide son panier, choisit son jour de retrait, commande, puis suit ou annule ses commandes dans « Mes commandes ».

## Quel est le problème ?

Le bouton « Commander » affiche seulement un message, sans rien envoyer.

## Pourquoi est-ce un problème ?

C'est la dernière pièce du parcours. Après cette tâche, un client commande et l'administrateur prépare, **entièrement en ligne**.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Non | |
| `store` | Oui | Pages de validation, de confirmation et « Mes commandes » |
| `admin` | Non | |

**Dépend de** : [T06](T06-creer-les-comptes-dans-store.md), [T07](T07-creer-l-api-des-commandes.md) et [T08](T08-gerer-les-commandes-dans-admin.md).

**Non inclus** : le paiement en ligne et la livraison, hors de la première version.

**Règles appliquées** :

- Métier : `VIS-5`, `CMD-2` à `CMD-9`, `CMD-11`, `CMD-12`, `CMD-13`, `USR-9`
- Technique : `DT-16`, `DT-17`, `DT-28`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Quand demander la connexion ? | Au moment de valider, pas pour remplir le panier | Le client voit d'abord ce qu'il achète (`CMD-8`) |
| Que faire si le prix ou le stock a changé ? | Montrer chaque changement dans le panier, avec le nouveau total à confirmer | `CMD-4`, `CMD-7` |
| Que faire si la réponse n'arrive pas ? | Renvoyer la même commande avec la même clé | `server` ne la créera pas en double (T07) |
| Quand vider le panier ? | Seulement après la confirmation de `server` | Rien n'est perdu en cas d'erreur |

## Étapes

- [ ] 1. Créer la page de validation : récapitulatif, jour de retrait, et rappel du paiement à la boucherie.
- [ ] 2. Envoyer la commande avec le total vu par le client et sa clé unique.
- [ ] 3. Traiter les refus : prix changé, stock insuffisant, variante retirée, jour devenu impossible.
- [ ] 4. Créer la page de confirmation, avec le numéro de commande et le jour de retrait.
- [ ] 5. Créer « Mes commandes » et le détail d'une commande, avec son étape.
- [ ] 6. Ajouter l'annulation, avec confirmation.
- [ ] 7. Tester le parcours et chaque refus.

## Critères de fin

- [ ] Un client remplit son panier, se connecte, choisit un jour et reçoit un numéro de commande.
- [ ] Cette commande apparaît dans `admin`, et le stock affiché dans `store` a baissé.
- [ ] Quand l'administrateur la marque « Prête », le client le voit en rechargeant la page (`CMD-13`).
- [ ] Un double clic sur « Commander » ne crée qu'une commande.
- [ ] Si le prix a changé, le client voit l'ancien et le nouveau prix, et doit confirmer (`CMD-4`).
- [ ] Si une viande manque, le client voit laquelle, et son panier est conservé (`CMD-7`).
- [ ] Seuls les jours possibles peuvent être choisis (`CMD-12`).
- [ ] Une commande « À préparer » peut être annulée, mais pas une commande « Prête » (`CMD-11`).
- [ ] La page rappelle avant l'envoi que la boucherie est fictive (`VIS-5`).
- [ ] Les états de chargement, aucune commande, erreur et réveil de `server` sont affichés.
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
