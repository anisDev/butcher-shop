---
name: plan-new-task
description: Planifie une nouvelle tâche de Butcher Shop dans docs/tasks (T01, T02…) selon le modèle du projet, sans écrire de code. À utiliser dès que l'utilisateur veut planifier, préparer, découper ou ajouter une tâche ou une fonctionnalité, même s'il dit seulement « on passe à la suite » ou « prépare la connexion ».
argument-hint: <idée de la tâche>
---

# Planifier une nouvelle tâche

Demande : $ARGUMENTS

Le résultat est un fichier de tâche que l'on peut développer sans revenir poser de questions. Ce skill modifie uniquement `docs/`. Il n'écrit pas de code et ne commence pas le développement : l'utilisateur veut relire le planning avant.

## 1. Comprendre

- Lire `docs/README.md`, `docs/tasks/README.md`, `docs/technique/decisions.md` et les spécifications métier concernées.
- Regarder le code concerné, pour décrire le problème tel qu'il est aujourd'hui.
- Si la demande est vide, proposer la prochaine tâche logique d'après les spécifications et les tâches existantes, puis attendre l'accord de l'utilisateur.

## 2. Délimiter

- Dire quelles parties changent : `server`, `store`, `admin`.
- Garder une tâche assez petite pour être relue en une fois. Si elle contient plusieurs résultats utiles séparément, proposer un découpage et ne planifier que la première partie.

## 3. Trancher les questions

| Question | Exemple | Que faire |
| --- | --- | --- |
| Métier : change ce que vit le client ou l'administrateur | Peut-on modifier une commande déjà passée ? | La poser à l'utilisateur, avec une recommandation |
| Technique : tout le reste | Quel outil, quelle structure, quel nom ? | Décider soi-même, en suivant les décisions du projet et les bonnes pratiques |

- Chercher d'abord la réponse dans `docs/`. Une question déjà tranchée n'est pas reposée.
- Poser les questions métier ensemble, avant de terminer le planning. Une question sans réponse reste dans « Questions ouvertes ».
- Vérifier dans la documentation officielle la version stable d'un outil avant de le choisir.
- Écrire chaque choix technique dans « Décisions prises ». S'il concerne aussi les tâches suivantes, l'ajouter à `docs/technique/decisions.md` avec le prochain numéro `DT`.

## 4. Mettre à jour les spécifications

Une nouvelle règle métier va d'abord dans `docs/metier/`, avec le prochain numéro de son document. Son statut est « Décidé » si l'utilisateur l'a confirmée, sinon « Proposé ».

## 5. Écrire la tâche

- Prendre le numéro qui suit le plus grand numéro du tableau.
- Copier `docs/tasks/TEMPLATE.md` vers `docs/tasks/Txx-nom-de-la-tache.md` et garder toutes ses sections, dans le même ordre. `T01` sert d'exemple.
- Écrire des étapes dans l'ordre de réalisation : données, `server`, puis interface.
- Écrire des critères de fin observables. Si l'interface change, inclure l'affichage sur mobile et les états de chargement, vide et erreur.
- Ajouter la ligne au tableau de `docs/tasks/README.md` avec le statut « To do » et la date du jour.

## 6. Conclure

Vérifier que les liens et les numéros cités existent. Donner ensuite à l'utilisateur le lien vers la tâche, un résumé court, les décisions importantes et les questions métier restantes. La suite est `/implementation-task Txx`.
