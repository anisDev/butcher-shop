# Structure du code

Chaque partie du code a une seule responsabilité. Ce document dit où placer chaque fichier.

## Front-end : `store` et `admin`

Les deux applications ont la même structure. Chacune a ses propres composants.

```text
src/
  routes/               Pages, appelées aussi conteneurs
    orders/
      OrdersPage.tsx    La page
      OrderRow.tsx      Composant utilisé uniquement par cette page
  components/           Composants réutilisables dans plusieurs pages
  hooks/                Logique d'état réutilisable
  api/                  Appels à server
  lib/                  Fonctions simples : formats, calculs d'affichage
  test/                 Préparation des tests et données d'exemple
  router.tsx            Liste des routes
worker/
  index.ts              Relais de /api/… vers server, exécuté par Cloudflare
```

`worker/index.ts` est identique dans `store` et `admin` : une modification se fait dans les deux.

### Conteneurs et composants

| | Conteneur (`routes/`) | Composant réutilisable (`components/`) |
| --- | --- | --- |
| Rôle | Une page : charge les données et assemble les composants | Un élément d'interface, comme un sélecteur de poids |
| Données | Les reçoit de React Router, qui utilise `api/` | Les reçoit par ses props |
| Actions | Décide quoi faire | Prévient son parent avec une fonction, comme `onChange` |
| Connaît l'adresse de la page | Oui | Non |
| État | Celui de la page | Uniquement le sien, comme un menu ouvert ou fermé |

### Où placer un composant ?

1. Il sert à une seule page : à côté de cette page, dans `routes/<page>/`.
2. Il sert à plusieurs pages de la même application : dans `components/`.
3. Il sert à `store` et à `admin` : une version dans chaque application. Un paquet partagé ne sera créé que si cette copie devient gênante.

Un composant commence au niveau 1 et monte au niveau 2 quand une deuxième page en a besoin.

### Où placer un état ?

1. Dans le composant qui l'utilise (`useState`).
2. Si plusieurs composants le partagent, dans leur parent commun.
3. Si sa logique devient longue, dans un hook de `hooks/`.
4. Si des pages éloignées le partagent, comme le panier, dans un contexte React.

- **Données venant de `server`** : chargées par le `loader` de la route et modifiées par son `action`. Elles ne sont pas recopiées dans un `useState`.
- **Valeur calculable** : calculée pendant l'affichage, comme le total du panier. Elle n'est pas stockée.
- **Filtre ou recherche** : dans l'adresse de la page, pour pouvoir la partager ou la recharger.

## Back-end : `server`

```text
server/
  prisma/               Schéma (contract.prisma), migrations et données d'exemple
  src/
    main.ts             Démarrage : configuration, connexion, port
    app.ts              Assemblage des couches
    config.ts           Lecture des variables d'environnement
    commands/           Commandes lancées dans un terminal, comme la création d'un administrateur
    routes/             Couche 1 : HTTP
    services/           Couche 2 : règles métier
    repositories/       Couche 3 : accès aux données
    db/                 Couche 4 : connexion Prisma et liste des migrations du code
  test/                 Préparation de la base de test
```

```mermaid
flowchart LR
    http([Requête]) --> routes["routes<br/>HTTP"] --> services["services<br/>règles métier"] --> repositories["repositories<br/>accès aux données"] --> orm["db<br/>Prisma"] --> pg[("PostgreSQL")]
```

| Couche | Fait | Ne fait pas |
| --- | --- | --- |
| `routes` | Lit la requête, demande au service de vérifier la session et le rôle, choisit le code de réponse | De règle métier, d'accès à la base |
| `services` | Contrôle les données reçues, applique les règles métier, décide des transactions | Connaître HTTP, utiliser Prisma directement |
| `repositories` | Lit et écrit les données, une responsabilité par domaine | De règle métier |
| `db` | Crée la connexion Prisma, lit la liste des migrations du code | Le reste |

- Une couche n'appelle que la suivante. `commands` appelle `services`, comme une route.
- Un endpoint réservé utilise `requireUser(accounts)` ou `requireUser(accounts, 'admin')`, dans `routes/session.ts`.
- Un service signale un refus avec une erreur métier, comme « stock insuffisant ». La route la traduit en code HTTP.
- Quand plusieurs écritures doivent réussir ensemble, le service ouvre une transaction avec une fonction fournie par `db`, puis la transmet aux repositories.

## Tests

| Partie | Ce qu'on teste |
| --- | --- |
| `services` | Chaque règle métier, avec son numéro dans le nom du test |
| `repositories` et contraintes | Sur un vrai PostgreSQL de test |
| `routes` | Codes de réponse et droits d'accès |
| Composants | Ce que l'utilisateur voit et fait, pas le code interne |

Les fichiers de test sont placés à côté du code testé, avec le suffixe `.test.ts` ou `.test.tsx`.
