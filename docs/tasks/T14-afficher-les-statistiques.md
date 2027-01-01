# T14 : Afficher les statistiques dans admin

## Que construisons-nous ?

Une page d'`admin` avec les ventes par jour, semaine ou mois, les meilleures ventes et l'état de la boucherie.

## Quel est le problème ?

Les commandes sont enregistrées, mais l'administrateur doit les compter lui-même.

## Pourquoi est-ce un problème ?

- Il ne sait pas ce qui se vend le mieux, ni quoi commander.
- Les statistiques font partie du rôle prévu d'`admin` (`STA-1`).

Cette tâche vient après l'ouverture : elle n'est pas nécessaire pour commander, et elle sera plus utile avec de vraies commandes.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Endpoint des statistiques |
| `store` | Non | |
| `admin` | Oui | Page des statistiques |

**Dépend de** : [T11](T11-gerer-le-stock-dans-admin.md).

**Non inclus** : l'export vers un tableur et la comparaison entre périodes.

**Règles appliquées** :

- Métier : `STA-1`, `STA-2`, `STA-3`, `STA-4`, `STK-7`, `USR-4`
- Technique : `AUT-8`, `DT-13`, `DT-16`, `DT-18`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Qui calcule ? | PostgreSQL, à chaque ouverture de la page | Peu de commandes, donc inutile de garder des résultats |
| Quand commence une semaine ? | Le lundi | Usage français |
| Où garder la période choisie ? | Dans l'adresse de la page | On peut la recharger ou la partager |
| Comment afficher les ventes ? | Un graphique simple, avec le même contenu dans un tableau | Lisible aussi avec un lecteur d'écran |

## Étapes

- [ ] 1. Créer les requêtes et le service des statistiques, à l'heure de Paris.
- [ ] 2. Créer l'endpoint `GET /admin/statistics` et décrire son format dans [API](../technique/api.md).
- [ ] 3. Créer la page : choix de la période, chiffres, graphique et meilleures ventes.
- [ ] 4. Ajouter les chiffres du moment : commandes à préparer, réapprovisionnement, valeur du stock.
- [ ] 5. Tester chaque calcul, dont les changements d'heure et les limites de mois.

## Critères de fin

- [ ] Une commande passée lundi et retirée mardi compte mardi (`STA-3`).
- [ ] Une commande retirée à 23 h 30 à Paris compte le bon jour, en été comme en hiver (`STA-2`).
- [ ] Une commande annulée ne change pas le chiffre d'affaires (`STA-4`).
- [ ] Les totaux affichés sont égaux à un calcul fait à la main sur des données d'exemple.
- [ ] Sans aucune vente, le panier moyen affiche 0 € et la page l'explique.
- [ ] Un client reçoit `403` (`USR-4`).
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
