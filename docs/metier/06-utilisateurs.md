# Utilisateurs et accès

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| USR-1 | Le client et l'administrateur peuvent se connecter et se déconnecter. | Décidé |
| USR-2 | Ils utilisent le même point de connexion. | Décidé |
| USR-3 | Chaque utilisateur a un rôle, client ou administrateur, qui définit ses accès. | Décidé |
| USR-4 | Seul l'administrateur accède à la gestion. | Décidé |
| USR-5 | Un utilisateur a un seul rôle. | Décidé |
| USR-6 | Une inscription crée toujours un client. Personne ne peut choisir le rôle administrateur en s'inscrivant. | Décidé |
| USR-7 | Le premier administrateur est créé par une commande lancée sur `server`, pas depuis un site. | Décidé |
| USR-8 | Une adresse e-mail correspond à un seul compte, sans tenir compte des majuscules. | Décidé |
| USR-9 | Un client ne voit que ses propres commandes. | Décidé |
| USR-10 | Un client donne son nom, son e-mail et son téléphone à l'inscription. Seuls lui et l'administrateur les voient. | Décidé |
| USR-11 | Si un client oublie son mot de passe, l'administrateur crée un lien de réinitialisation et le lui transmet. Le lien fonctionne une seule fois, pendant 1 heure. L'administrateur ne voit jamais le mot de passe. | Décidé |
| USR-12 | Un client peut supprimer son compte s'il n'a aucune commande en cours. Son nom, son e-mail et son téléphone sont effacés. Ses commandes restent, sans lien avec lui. | Décidé |

## Droits

Cette répartition détaille `USR-3` et `USR-4`.

| Action | Visiteur | Client | Administrateur |
| --- | :---: | :---: | :---: |
| Consulter le catalogue | Oui | Oui | Oui |
| Créer un compte client | Oui | Non | Non |
| Passer une commande | Non | Oui | Non |
| Voir et annuler ses propres commandes | Non | Oui | Non |
| Supprimer son propre compte | Non | Oui | Non |
| Voir toutes les commandes et changer leur étape | Non | Non | Oui |
| Créer un lien de réinitialisation pour un client | Non | Non | Oui |
| Gérer les catégories, les articles et les variantes | Non | Non | Oui |
| Gérer le stock | Non | Non | Oui |
| Consulter les statistiques | Non | Non | Oui |

## Critères d'acceptation

- **USR-4** : un client connecté qui appelle directement un endpoint de gestion est refusé, même sans passer par `admin`.
- **USR-6** : une inscription qui demande le rôle administrateur ne crée pas d'administrateur.
- **USR-8** : si `Client@exemple.fr` existe, `client@exemple.fr` ne peut pas être créé.
- **USR-9** : un client qui demande la commande d'un autre reçoit la même réponse que si elle n'existait pas.
- **USR-11** : un lien déjà utilisé, ou vieux de plus d'une heure, est refusé. Utiliser le lien déconnecte le client partout.
- **USR-12** : une commande « À préparer » ou « Prête » empêche la suppression. Après la suppression, l'adresse e-mail peut servir à un nouveau compte.

La partie technique est décrite dans [Authentification](../technique/authentification.md).
