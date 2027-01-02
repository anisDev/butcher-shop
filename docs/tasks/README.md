# Suivi des tâches

## Tableau

| N° | Tâche | Statut | Mis à jour |
| --- | --- | --- | --- |
| [T01](T01-creer-la-base-de-donnees.md) | Créer la base de données | Published | 2027-01-02 |
| [T02](T02-creer-l-api-du-catalogue.md) | Créer l'API du catalogue | Published | 2027-01-02 |
| [T03](T03-mettre-server-en-ligne.md) | Mettre server et la base en ligne | Published | 2027-01-02 |
| [T04](T04-afficher-le-vrai-catalogue.md) | Afficher le vrai catalogue dans store | Published | 2027-01-02 |
| [T05](T05-creer-l-api-des-comptes.md) | Créer l'API des comptes et de la connexion | Implemented | 2027-01-02 |
| [T06](T06-creer-les-comptes-dans-store.md) | Créer les comptes dans store | To do | 2027-01-01 |
| [T07](T07-creer-l-api-des-commandes.md) | Créer l'API des commandes | To do | 2027-01-01 |
| [T08](T08-gerer-les-commandes-dans-admin.md) | Gérer les commandes dans admin | To do | 2027-01-01 |
| [T09](T09-commander-dans-store.md) | Commander et suivre ses commandes dans store | To do | 2027-01-01 |
| [T10](T10-gerer-le-catalogue-dans-admin.md) | Gérer le catalogue dans admin | To do | 2027-01-01 |
| [T11](T11-gerer-le-stock-dans-admin.md) | Gérer le stock dans admin | To do | 2027-01-01 |
| [T12](T12-aider-et-supprimer-un-compte.md) | Aider un client et supprimer un compte | To do | 2027-01-01 |
| [T13](T13-ouvrir-la-demo-au-public.md) | Ouvrir la démo au public | To do | 2027-01-01 |
| [T14](T14-afficher-les-statistiques.md) | Afficher les statistiques dans admin | To do | 2027-01-01 |

## Chemin vers la production

Chaque étape donne un résultat visible en ligne.

| Étape | Tâches | Résultat |
| --- | --- | --- |
| 1. Le vrai catalogue | T01 à T04 | Les clients voient les produits et le stock de la base |
| 2. La commande complète | T05 à T09 | Un client commande, l'administrateur prépare, le client suit et retire |
| 3. L'ouverture au public | T10 à T13 | La boucherie se gère sans toucher à la base, et l'adresse peut être partagée |
| 4. Après l'ouverture | T14 | L'administrateur consulte ses statistiques |

```mermaid
flowchart LR
    T01 --> T02 --> T03
    T03 --> T04
    T03 --> T05
    T04 --> T06
    T05 --> T06
    T05 --> T07 --> T08
    T06 --> T09
    T08 --> T09
    T08 --> T10 --> T11
    T06 --> T12
    T08 --> T12
    T09 --> T13
    T11 --> T13
    T12 --> T13
    T11 --> T14
```

L'ordre des numéros respecte toutes les dépendances.

## Statuts

```mermaid
flowchart LR
    todo[To do] -->|implementation-task| progress[In progress] -->|implementation-task| implemented[Implemented] -->|verify-task| verified[Verified] -->|finalize-task| published[Published]
    implemented -.->|problème trouvé| progress
    verified -.->|problème trouvé| progress
```

| Statut | La tâche passe à ce statut quand… |
| --- | --- |
| To do | Son planning est écrit, le développement n'a pas commencé |
| In progress | Le développement commence |
| Implemented | Toutes les étapes sont codées, et les vérifications automatiques réussissent |
| Verified | Le code est relu et tous les critères de fin sont contrôlés |
| Published | Le résultat est en ligne et contrôlé sur le site de production |

## Skills

Chaque étape est réalisée par un skill, à lancer avec le numéro de la tâche.

| Ordre | Commande | Rôle |
| --- | --- | --- |
| 1 | `/plan-new-task <idée>` | Écrit le planning, sans coder |
| 2 | `/implementation-task T01` | Développe la tâche sur sa branche |
| 3 | `/verify-task T01` | Relit le code, contrôle l'interface et le mobile |
| 4 | `/finalize-task T01` | Fusionne dans `main`, puis contrôle la mise en ligne |

`/finalize-task` ne démarre que si le responsable du projet la lance lui-même, car elle met les sites en ligne.

## Règles de suivi

- Chaque tâche suit le [modèle](TEMPLATE.md), dans un fichier `Txx-nom-de-la-tache.md`.
- Les numéros se suivent et ne sont jamais réutilisés.
- À chaque changement de statut, on met à jour le tableau ci-dessus et l'historique de la tâche, dans le même commit.
- Une seule tâche est « In progress » à la fois.
- Le développement se fait sur une branche `txx-nom-de-la-tache`.
