# Authentification et autorisation

- **Authentification** : vérifier qui est l'utilisateur.
- **Autorisation** : vérifier ce que son rôle lui permet de faire.

Les droits de chaque rôle sont dans [Utilisateurs et accès](../metier/06-utilisateurs.md).

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| AUT-1 | L'authentification est développée dans le projet, sans service externe. | Décidé |
| AUT-2 | Les mots de passe sont hachés avec un outil comme bcrypt. Ils ne sont jamais enregistrés en clair. | Décidé |
| AUT-3 | Un seul point de connexion sert au client et à l'administrateur. | Décidé |
| AUT-4 | bcrypt utilise un coût de 10 au minimum. | Décidé |
| AUT-5 | Un mot de passe fait au moins 12 caractères et au plus 72 octets, car bcrypt peut ignorer la suite. | Décidé |
| AUT-6 | La session est enregistrée dans PostgreSQL et dure 7 jours. La déconnexion la supprime, donc elle est immédiate. | Décidé |
| AUT-7 | Le navigateur reçoit un jeton aléatoire dans un cookie `HttpOnly`, `Secure` et `SameSite=Lax`. La base n'en garde que l'empreinte SHA-256. | Décidé |
| AUT-8 | `server` vérifie la session et le rôle à chaque requête protégée. Cacher un bouton ne suffit pas. | Décidé |
| AUT-9 | Une adresse inconnue et un mauvais mot de passe donnent le même message d'erreur. | Décidé |
| AUT-10 | Les essais de connexion sont limités, pour freiner la recherche de mots de passe. | Décidé |
| AUT-11 | `server` n'accepte que les requêtes relayées par `store` et `admin`, reconnues grâce à un secret partagé (`DT-28`). | Décidé |
| AUT-12 | Une requête qui modifie des données doit venir d'une page de `store` ou de `admin`, vérifiée avec l'en-tête `Origin`. Un autre site ne peut donc pas agir à la place d'un utilisateur connecté. | Décidé |

## Endpoints

| Méthode et chemin | Rôle | Accès |
| --- | --- | --- |
| `POST /auth/register` | Créer un compte client | Visiteur |
| `POST /auth/login` | Se connecter | Visiteur |
| `POST /auth/logout` | Se déconnecter | Tous, car se déconnecter réussit toujours |
| `GET /auth/me` | Connaître l'utilisateur connecté et son rôle | Utilisateur connecté |
| `DELETE /auth/me` | Supprimer son compte (`USR-12`) | Client |
| `POST /auth/reset-password` | Choisir un nouveau mot de passe avec un lien (`USR-11`) | Visiteur avec un lien |

Le format des demandes et des réponses est dans [API](api.md#connexion). Les deux derniers endpoints arrivent avec T12.

## Limite d'essais

| Action | Limite | Comptée par |
| --- | --- | --- |
| Connexion | 5 échecs en 15 minutes | Adresse e-mail, et adresse IP |
| Inscription | 5 par heure | Adresse IP |

Une fois la limite atteinte, même le bon mot de passe est refusé (`AUT-10`). Les compteurs sont en mémoire : un redémarrage de `server` les remet à zéro.

## Connexion

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant A as store ou admin
    participant S as server
    participant D as PostgreSQL

    U->>A: e-mail et mot de passe
    A->>S: POST /auth/login
    S->>D: cherche l'utilisateur
    D-->>S: empreinte du mot de passe et rôle
    S->>S: vérifie avec bcrypt
    alt identifiants corrects
        S->>D: crée la session
        S-->>A: 200, cookie et rôle
    else identifiants incorrects
        S-->>A: 401, message identique dans tous les cas
    end
```

## Autorisation

| Situation | Réponse de `server` |
| --- | --- |
| Pas de session, ou session expirée | `401` : il faut se connecter |
| Session valide, mais rôle insuffisant | `403` : accès refusé |
| Session valide et rôle correct | La requête est traitée |

Un client peut donc se connecter depuis `admin`, puisque le point de connexion est le même. Il reçoit ensuite `403` sur toute la gestion, et `admin` affiche « Accès refusé ».

Chaque site relaie les requêtes vers `server` (`DT-28`), donc le cookie appartient au site où l'on se connecte. On se connecte séparément dans `store` et dans `admin`, avec le même compte et le même point de connexion.
