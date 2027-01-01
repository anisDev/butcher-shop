# Suivi des tâches

## Tableau

| N° | Tâche | Statut | Mis à jour |
| --- | --- | --- | --- |
| [T01](T01-creer-la-base-de-donnees.md) | Créer la base de données | Verified | 2027-01-01 |
| [T02](T02-creer-l-api-du-catalogue.md) | Créer l'API du catalogue | Implemented | 2027-01-01 |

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
