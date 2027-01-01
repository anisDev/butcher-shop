# T12 : Aider un client et supprimer un compte

## Que construisons-nous ?

L'administrateur peut créer un lien pour un client qui a oublié son mot de passe. Le client peut supprimer lui-même son compte.

## Quel est le problème ?

Un mot de passe oublié fait perdre le compte, et un client ne peut pas effacer ses données.

## Pourquoi est-ce un problème ?

- Un client bloqué ne revient pas.
- Un site public qui garde des données personnelles doit permettre de les effacer.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Migration, liens de réinitialisation, suppression de compte |
| `store` | Oui | Page du nouveau mot de passe, suppression dans « Mon compte » |
| `admin` | Oui | Recherche d'un client et création du lien |

**Dépend de** : [T06](T06-creer-les-comptes-dans-store.md) et [T08](T08-gerer-les-commandes-dans-admin.md).

**Non inclus** : l'envoi du lien par e-mail et la modification du profil.

**Règles appliquées** :

- Métier : `VIS-6`, `USR-10`, `USR-11`, `USR-12`
- Technique : `AUT-2`, `AUT-5`, `AUT-6`, `AUT-10`, `DT-18`, `DT-31`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment protéger le lien ? | Un jeton aléatoire, dont la base garde seulement l'empreinte | Même principe que les sessions (`AUT-7`) |
| Où mettre le jeton dans l'adresse ? | Après un `#` | Cette partie n'est jamais envoyée aux serveurs, donc elle ne reste pas dans leurs journaux |
| Et si l'administrateur crée deux liens ? | Le nouveau annule l'ancien | Un seul lien valable à la fois |
| Peut-on réinitialiser un administrateur ainsi ? | Non, seulement avec la commande de T05 | Un compte administrateur volé ne permet pas d'en prendre un autre |
| Comment confirmer une suppression ? | Le client saisit de nouveau son mot de passe | C'est définitif, et l'appareil peut être partagé |
| Que reste-t-il après la suppression ? | Une ligne anonyme, sans connexion possible | Les commandes et les statistiques restent justes (`USR-12`) |

## Étapes

- [ ] 1. Ajouter `password_resets` et `users.deleted_at` avec une migration, puis mettre à jour l'ERD.
- [ ] 2. Créer le service des liens : création, utilisation, expiration.
- [ ] 3. Créer le service de suppression, dans une transaction.
- [ ] 4. Créer dans `admin` la recherche d'un client et le bouton qui copie le lien.
- [ ] 5. Créer dans `store` la page du nouveau mot de passe, et expliquer la marche à suivre sur la page de connexion.
- [ ] 6. Ajouter la suppression dans « Mon compte », et mettre à jour « Données personnelles ».
- [ ] 7. Tester chaque règle.
- [ ] 8. **Responsable du projet** : appliquer la migration en production.

## Critères de fin

- [ ] Avec un lien, le client choisit un nouveau mot de passe, et l'ancien ne fonctionne plus (`USR-11`).
- [ ] Un lien déjà utilisé, remplacé ou vieux de plus d'une heure est refusé (`USR-11`).
- [ ] Utiliser un lien ferme toutes les sessions du client (`USR-11`).
- [ ] Un lien ne peut pas être créé pour un administrateur.
- [ ] La suppression est refusée avec une commande « À préparer » ou « Prête » (`USR-12`).
- [ ] Après la suppression, le nom, l'e-mail et le téléphone n'existent plus dans la base (`USR-12`).
- [ ] Les anciennes commandes restent visibles dans `admin`, sous « Compte supprimé ».
- [ ] La même adresse e-mail peut créer un nouveau compte (`USR-12`).
- [ ] Les états de chargement, erreur et réveil de `server` sont affichés.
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
