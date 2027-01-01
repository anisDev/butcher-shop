# T08 : Gérer les commandes dans admin

## Que construisons-nous ?

L'administrateur se connecte à `admin`, voit les commandes par jour de retrait et les fait avancer : « Prête », puis « Retirée », ou « Annulée ».

## Quel est le problème ?

`admin` affiche des commandes fictives, et n'importe qui peut l'ouvrir.

## Pourquoi est-ce un problème ?

- Une vraie commande arriverait dans la base sans que personne la prépare. Cette tâche vient donc avant la commande dans `store` (T09).
- Les commandes contiennent le nom et le téléphone des clients : elles doivent être protégées (`USR-4`, `USR-10`).

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Endpoints `/admin/orders` |
| `store` | Non | |
| `admin` | Oui | React Router, connexion, page des commandes |

**Dépend de** : [T05](T05-creer-l-api-des-comptes.md) et [T07](T07-creer-l-api-des-commandes.md).

**Non inclus** : la gestion des articles (T10) et du stock (T11). Leurs tableaux fictifs sont retirés en attendant.

**Règles appliquées** :

- Métier : `CMD-1`, `CMD-10`, `CMD-11`, `CMD-14`, `STK-6`, `USR-1`, `USR-2`, `USR-3`, `USR-4`, `USR-10`
- Technique : `AUT-3`, `AUT-8`, `DT-16`, `DT-17`, `DT-18`, `DT-28`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Que voit un client qui se connecte à `admin` ? | « Accès refusé », avec un bouton pour se déconnecter | Même point de connexion, mais rôle insuffisant (`USR-4`) |
| Quelles commandes afficher d'abord ? | Celles en cours, du jour de retrait le plus proche au plus lointain. Les terminées sont dans un filtre | C'est le travail à faire aujourd'hui |
| Et si deux personnes changent la même commande ? | `server` refuse si l'étape a déjà changé, et `admin` recharge la commande | Évite par exemple de préparer une commande annulée |
| Faut-il confirmer ? | Oui pour « Annulée » et « Retirée » | Ces deux étapes sont définitives (`CMD-10`) |
| Comment voir les nouvelles commandes ? | La page se met à jour toutes les 60 secondes, seulement quand elle est affichée | Assez rapide pour une boucherie, et économise l'hébergement gratuit |

## Étapes

- [ ] 1. Créer le service et les endpoints `/admin/orders`, en réutilisant l'annulation de T07.
- [ ] 2. Installer React Router et Vitest dans `admin`, puis créer la mise en page et la page de connexion.
- [ ] 3. Protéger toutes les pages : connexion demandée, puis rôle vérifié.
- [ ] 4. Créer la page des commandes, avec les filtres par étape et par jour dans l'adresse.
- [ ] 5. Créer le détail d'une commande : lignes, poids, total, nom et téléphone du client.
- [ ] 6. Ajouter les boutons d'étape et leurs confirmations.
- [ ] 7. Retirer les données fictives et ajouter les tests à GitHub Actions.

## Critères de fin

- [ ] Sans connexion, toutes les pages d'`admin` ramènent à la connexion.
- [ ] Un client connecté voit « Accès refusé », et `/api/admin/orders` lui répond `403` (`USR-4`).
- [ ] Les commandes sont regroupées par jour de retrait, avec le nom et le téléphone du client (`CMD-14`).
- [ ] Une commande passe de « À préparer » à « Prête », puis à « Retirée » avec la date du retrait (`CMD-10`).
- [ ] Une étape impossible est refusée par `server`, même sans passer par `admin` (`CMD-10`).
- [ ] Annuler une commande « Prête » remet le stock (`CMD-11`, `STK-6`).
- [ ] Une commande modifiée ailleurs affiche un message clair, puis son étape réelle.
- [ ] Les états de chargement, liste vide, erreur et réveil de `server` sont affichés.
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
