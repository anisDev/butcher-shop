# T05 : Créer l'API des comptes et de la connexion

## Que construisons-nous ?

Les endpoints pour s'inscrire, se connecter, se déconnecter et connaître l'utilisateur connecté. Le client et l'administrateur utilisent le même point de connexion, et leur rôle décide de leurs accès.

## Quel est le problème ?

`server` ne sait pas qui envoie une requête.

## Pourquoi est-ce un problème ?

- Une commande doit appartenir à un client (`CMD-8`, `USR-9`).
- Sans rôle vérifié, n'importe qui pourrait gérer la boucherie (`USR-4`).

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Migration, endpoints `/auth`, contrôle de la session et du rôle, commande de création d'un administrateur |
| `store` | Non | |
| `admin` | Non | |

**Dépend de** : [T03](T03-mettre-server-en-ligne.md).

**Non inclus** : les écrans (T06 et T08), le mot de passe oublié et la suppression du compte (T12).

**Règles appliquées** :

- Métier : `USR-1`, `USR-2`, `USR-3`, `USR-4`, `USR-5`, `USR-6`, `USR-7`, `USR-8`, `USR-10`
- Technique : `AUT-1` à `AUT-12`, `DT-11`, `DT-12`, `DT-18`, `DT-26`, `DT-29`, `DT-31`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Comment limiter les essais ? | 5 échecs en 15 minutes par adresse e-mail et par adresse IP, comptés en mémoire | Il n'y a qu'un seul `server`, donc une table n'apporterait rien |
| Et les inscriptions ? | 5 par heure et par adresse IP | Freine les faux comptes sur un site public |
| Comment cacher si une adresse existe à la connexion ? | Calculer bcrypt même pour une adresse inconnue | La durée de la réponse ne doit rien révéler (`AUT-9`) |
| Quel format pour le téléphone ? | Numéro français ou international, enregistré au format `+33…` | Un seul format dans la base |
| Comment nettoyer les sessions expirées ? | À chaque connexion réussie | Pas de tâche programmée à gérer |
| Comment créer l'administrateur ? | Une commande lancée par le responsable du projet, qui demande le mot de passe sans l'afficher | `USR-7`. Le mot de passe ne reste pas dans l'historique du terminal |

## Étapes

- [ ] 1. Ajouter `users.phone` avec une migration, puis mettre à jour l'ERD.
- [ ] 2. Créer les repositories des utilisateurs et des sessions.
- [ ] 3. Créer le service des comptes : inscription, connexion, déconnexion, limite d'essais.
- [ ] 4. Créer le contrôle de session et le contrôle de rôle, réutilisables par toutes les routes.
- [ ] 5. Ajouter le contrôle de l'en-tête `Origin` sur les requêtes qui modifient des données.
- [ ] 6. Créer les routes `/auth` et décrire leur format dans [API](../technique/api.md).
- [ ] 7. Créer la commande `npm run admin:create`.
- [ ] 8. Tester chaque règle, et le refus d'un client sur une route réservée à l'administrateur.
- [ ] 9. **Responsable du projet** : appliquer la migration en production, puis créer l'administrateur.

## Critères de fin

- [ ] Une inscription crée un client connecté, même si la requête demande le rôle administrateur (`USR-6`).
- [ ] Une adresse déjà utilisée est refusée, même avec d'autres majuscules (`USR-8`).
- [ ] Un mot de passe de 11 caractères, ou de plus de 72 octets, est refusé (`AUT-5`).
- [ ] Une adresse inconnue et un mauvais mot de passe donnent exactement la même réponse (`AUT-9`).
- [ ] Le sixième essai en 15 minutes est refusé, même avec le bon mot de passe (`AUT-10`).
- [ ] Après une déconnexion, l'ancien cookie est refusé (`AUT-6`).
- [ ] Une session de plus de 7 jours est refusée (`AUT-6`).
- [ ] Sur une route d'administration, un visiteur reçoit `401` et un client `403` (`USR-4`).
- [ ] Une requête de modification venant d'un autre site est refusée (`AUT-12`).
- [ ] La base ne contient ni mot de passe, ni jeton de session lisible (`AUT-2`, `AUT-7`).
- [ ] En ligne, une connexion prend moins de 2 secondes quand `server` est réveillé.
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
