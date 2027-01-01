# T06 : Créer les comptes dans store

## Que construisons-nous ?

Les pages pour s'inscrire, se connecter, voir ses informations et se déconnecter, avec une page qui explique les données gardées.

## Quel est le problème ?

L'API des comptes existe, mais un client ne peut pas l'utiliser.

## Pourquoi est-ce un problème ?

- Il faut être connecté pour commander (`CMD-8`).
- Un site qui demande un nom et un téléphone doit expliquer pourquoi (`VIS-6`).

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Non | |
| `store` | Oui | Pages d'inscription, de connexion, de compte et de données personnelles |
| `admin` | Non | |

**Dépend de** : [T04](T04-afficher-le-vrai-catalogue.md) et [T05](T05-creer-l-api-des-comptes.md).

**Non inclus** : la modification du profil, le mot de passe oublié et la suppression du compte (T12).

**Règles appliquées** :

- Métier : `VIS-5`, `VIS-6`, `USR-1`, `USR-2`, `USR-6`, `USR-10`
- Technique : `AUT-5`, `AUT-9`, `DT-16`, `DT-17`, `DT-28`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment les pages savent-elles si le client est connecté ? | Le `loader` principal lit `/api/auth/me`, et les autres pages réutilisent sa réponse | Une seule source, sans copie dans un état |
| Où va le client après la connexion ? | Sur la page qu'il voulait ouvrir, sinon sur le catalogue | Son panier est conservé, il continue sa commande |
| Et si cette page est sur un autre site ? | Seules les adresses internes sont acceptées | Évite d'envoyer le client vers un faux site |
| Où mettre l'adresse de contact ? | Dans une variable de GitHub Actions, lue pendant le build | Elle est visible sur le site, mais peut changer sans modifier le code |

## Étapes

- [ ] 1. **Responsable du projet** : créer l'adresse e-mail réservée au projet et l'enregistrer dans GitHub.
- [ ] 2. Lire l'utilisateur connecté au chargement du site et l'afficher dans l'en-tête.
- [ ] 3. Créer les pages d'inscription et de connexion, avec leurs `action`.
- [ ] 4. Créer la page « Mon compte » et la déconnexion.
- [ ] 5. Créer la page « Données personnelles » et le contact dans le pied de page.
- [ ] 6. Rediriger vers la connexion les pages réservées, puis revenir à la page demandée.
- [ ] 7. Tester les formulaires et les redirections.

## Critères de fin

- [ ] Un visiteur s'inscrit, se déconnecte puis se reconnecte.
- [ ] Le panier est conservé après l'inscription et après la connexion.
- [ ] Chaque erreur est affichée près du champ concerné, et la saisie n'est pas perdue.
- [ ] Les gestionnaires de mots de passe remplissent correctement les formulaires.
- [ ] L'inscription rappelle que la boucherie est fictive et renvoie vers « Données personnelles » (`VIS-5`, `VIS-6`).
- [ ] Une session expirée ramène à la connexion, sans page d'erreur.
- [ ] Les états d'envoi, d'erreur et de réveil de `server` sont affichés.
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
