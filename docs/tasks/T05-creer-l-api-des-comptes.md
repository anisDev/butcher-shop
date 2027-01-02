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
| `store` et `admin` | Un peu | Le relais donne l'adresse du site à `server`. Aucun écran ne change |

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
| Comment `server` reconnaît-il une page du site ? | Le relais ajoute l'adresse du site dans `X-Site-Origin`, comparée à `Origin` (`DT-33`) | Aucune liste d'adresses à tenir à jour dans Render |
| Comment reconnaître un visiteur en IPv6 ? | Par le début de son adresse (`/64`) | Il dispose de toutes les adresses qui ont ce début, et contournerait la limite |
| Et si l'adresse IP est inconnue ? | Seule l'adresse e-mail est limitée | Sinon tous ces visiteurs se bloqueraient entre eux |
| Que fait la déconnexion sans session ? | Elle répond `204` et efface le cookie | Se déconnecter réussit toujours, même si la session a déjà expiré |
| Un utilisateur connecté peut-il s'inscrire ? | Non, réponse `409` | L'inscription est réservée au visiteur, selon les droits de `USR-3` |
| Quels outils pour contrôler les données ? | `zod` pour les champs, `libphonenumber-js` pour le téléphone (`DT-34`) | Un message par champ, et les numéros de tous les pays |

## Étapes

- [x] 1. Ajouter `users.phone` avec une migration, puis mettre à jour l'ERD.
- [x] 2. Créer les repositories des utilisateurs et des sessions.
- [x] 3. Créer le service des comptes : inscription, connexion, déconnexion, limite d'essais.
- [x] 4. Créer le contrôle de session et le contrôle de rôle, réutilisables par toutes les routes.
- [x] 5. Ajouter le contrôle de l'en-tête `Origin` sur les requêtes qui modifient des données.
- [x] 6. Créer les routes `/auth` et décrire leur format dans [API](../technique/api.md).
- [x] 7. Créer la commande `npm run admin:create`.
- [x] 8. Tester chaque règle, et le refus d'un client sur une route réservée à l'administrateur.
- [x] 9. **Responsable du projet** : appliquer la migration en production, puis créer l'administrateur.

## Critères de fin

### Avant la fusion

- [x] Une inscription crée un client connecté, même si la requête demande le rôle administrateur (`USR-6`).
- [x] Une adresse déjà utilisée est refusée, même avec d'autres majuscules (`USR-8`).
- [x] Un mot de passe de 11 caractères, ou de plus de 72 octets, est refusé (`AUT-5`).
- [x] Une adresse inconnue et un mauvais mot de passe donnent exactement la même réponse (`AUT-9`).
- [x] Le sixième essai en 15 minutes est refusé, même avec le bon mot de passe (`AUT-10`).
- [x] Après une déconnexion, l'ancien cookie est refusé (`AUT-6`).
- [x] Une session de plus de 7 jours est refusée (`AUT-6`).
- [x] Sur une route d'administration, un visiteur reçoit `401` et un client `403` (`USR-4`).
- [x] Une requête de modification venant d'un autre site est refusée (`AUT-12`).
- [x] La base ne contient ni mot de passe, ni jeton de session lisible (`AUT-2`, `AUT-7`).

### En ligne

Ces critères demandent la pull request et la fusion. Ils sont contrôlés par `finalize-task`.

- [x] Une connexion prend moins de 2 secondes quand `server` est réveillé.
- [x] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

**2027-01-02** : vérifiée sur la branche. `server` a été installé comme sur Render (Node.js 26, sans outils de développement), avec une base temporaire.

| Contrôle | Résultat |
| --- | --- |
| Lint, types, tests, builds et Docker Compose | Réussis : 128 tests pour `server`, 57 pour `store`, 15 pour `admin` |
| Inscription qui demande le rôle administrateur | Crée un client connecté |
| Adresse déjà utilisée, avec des majuscules | `409`. Sur 12 inscriptions simultanées, une seule réussit |
| Mots de passe de 11 caractères et de 73 octets | `400`. 12 caractères et 72 octets sont acceptés |
| Adresse inconnue et mauvais mot de passe | Même réponse `401`, même durée (55 ms) |
| Sixième essai avec le bon mot de passe | `429`. Sur 12 essais simultanés, 5 sont traités |
| Ancien cookie après déconnexion, session expirée | `401` |
| Route d'administration | `401` pour un visiteur, `403` pour un client, sur une route de test : les vraies arrivent avec T08 |
| Demande venant d'un autre site, ou sans `Origin` | `403` |
| Contenu de la base | Aucun mot de passe ni jeton lisible |
| Ancienne version de `server` avec la base migrée | Fonctionne (`DT-31`) |
| `store` et `admin` à 375, 768 et 1280 px | Affichage inchangé, aucune erreur dans la console. `admin` regardé à 375 px seulement |

**Problème corrigé** : une panne de la base comptait comme une inscription. Après 5 pannes, le visiteur était bloqué pendant une heure.

**Contrôlé en ligne le 2027-01-02**, depuis les deux sites : bonne version de `server`, 9 produits, `401` sans session, `403` pour un autre site ou un accès direct. Une connexion refusée répond en 0,5 seconde, calcul bcrypt compris. La connexion de l'administrateur, faite par le responsable du projet, réussit en 0,65 seconde. L'affichage est correct sur ordinateur et à 375 px.

**Non contrôlé** : le cookie dans Safari en local.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
| 2027-01-02 | In progress | Développement commencé sur la branche `t05-creer-l-api-des-comptes` |
| 2027-01-02 | Implemented | Étapes 1 à 8 terminées. L'étape 9 est à faire par le responsable du projet avant la fusion |
| 2027-01-02 | Verified | Critères avant la fusion réussis. Un problème corrigé |
| 2027-01-02 | Verified | Fusionnée et en ligne ([PR 5](https://github.com/anisDev/butcher-shop/pull/5)). Il reste à essayer une connexion réussie |
| 2027-01-02 | Published | Connexion réussie en production |
