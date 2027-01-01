---
name: implementation-task
description: Développe une tâche planifiée de Butcher Shop (T01, T02…) sur sa branche, en plaçant le code dans la bonne application et la bonne couche. À utiliser quand l'utilisateur demande de commencer, coder, développer, implémenter ou reprendre une tâche de docs/tasks.
argument-hint: <numéro, par exemple T01>
---

# Développer une tâche

Tâche : $ARGUMENTS

Si le numéro manque, prendre la tâche « In progress », sinon la seule tâche « To do ». S'il y a plusieurs possibilités, demander laquelle.

## 1. Contrôler avant de commencer

Lire la tâche, les règles qu'elle cite et `docs/technique/structure-du-code.md`. S'arrêter et expliquer la raison si :

- la section « Questions ouvertes » contient une question métier sans réponse ;
- une règle citée est encore « Proposé » ;
- une autre tâche est « In progress » ;
- des modifications non commitées n'ont pas de rapport avec la tâche.

Créer ensuite la branche `txx-nom-de-la-tache` depuis `main` à jour, ou reprendre la branche existante. Ne pas développer sur `main`, car chaque push y met les sites en ligne. Passer la tâche à « In progress ».

## 2. Déterminer où va le code

Confirmer le périmètre de la tâche en regardant le code réel :

| La tâche touche… | Travail |
| --- | --- |
| Uniquement le back-end | `server` |
| Uniquement le front-end | `store`, `admin` ou les deux : décider pour chaque écran selon son utilisateur, client ou administrateur |
| Les deux | `server` d'abord, puis l'interface qui l'utilise |

Annoncer ce choix en une ou deux phrases avant de coder. S'il diffère de la tâche, corriger la tâche.

## 3. Développer

Suivre les étapes de la tâche dans l'ordre. Écrire les tests en même temps que le code et cocher chaque étape terminée, pour que le suivi reste juste si le travail est interrompu.

**Front-end**

- Un conteneur par page dans `routes/`, relié à React Router. Il charge les données et assemble les composants.
- Placer chaque composant et chaque état avec les deux listes de `structure-du-code.md`. Une page qui devient longue est découpée en composants.
- Chercher un composant existant avant d'en créer un.
- Prévoir les états de chargement, vide, erreur et succès, l'affichage à partir de 375 px, le clavier et les noms accessibles.

**Back-end**

- Respecter les couches `routes` → `services` → `repositories` → `db`, sans en sauter. Une règle métier va dans `services`.
- Vérifier la session et le rôle sur chaque endpoint protégé, même si l'interface cache déjà le bouton.
- Ne jamais faire confiance à un prix, un total ou un rôle envoyé par le navigateur.
- Après un changement du schéma, créer une migration et la relire. L'appliquer uniquement à la base de développement : l'utilisateur gère la production.

**Si le planning ne correspond pas à la réalité**

- Choix technique : décider, puis l'écrire dans « Décisions prises ».
- Choix métier : s'arrêter et demander à l'utilisateur.
- Travail utile mais hors de la tâche : le signaler à la fin sans le faire.

## 4. Terminer

- Lancer le lint, les types, les tests et le build de chaque partie modifiée. Corriger jusqu'à ce que tout réussisse.
- Mettre à jour `docs/` et `README.md` si le fonctionnement a changé.
- Passer la tâche à « Implemented » et commiter sur la branche, avec un message en français qui commence par le numéro de la tâche.
- Ne pas pousser ni fusionner : c'est le rôle de `finalize-task`.

Résumer ce qui a été fait, où se trouve le code et ce qui reste incertain. La suite est `/verify-task Txx`.
