---
name: verify-task
description: Vérifie une tâche développée de Butcher Shop (T01, T02…) avec une relecture du code, les tests, les critères de fin et un contrôle réel de l'interface, de l'expérience utilisateur et du mobile. À utiliser quand l'utilisateur demande de vérifier, tester, relire ou contrôler une tâche, avant de la finaliser.
argument-hint: <numéro, par exemple T01>
---

# Vérifier une tâche

Tâche : $ARGUMENTS

Si le numéro manque, prendre la tâche « Implemented ». Se placer sur sa branche, lire la tâche et les règles citées. Si elle n'est pas « Implemented », le dire et s'arrêter.

Chercher activement ce qui ne marche pas, sans supposer que le développement est correct. Un contrôle compte seulement s'il a été réellement fait : noter ce qui n'a pas pu l'être.

## 1. Relire le code

Relire toutes les différences entre `main` et la branche :

- **Exactitude** : erreurs de logique, cas limites, accès simultanés.
- **Règles métier** : chaque règle citée est appliquée dans `services` et testée.
- **Structure** : couches et composants placés selon `docs/technique/structure-du-code.md`.
- **Sécurité** : droits vérifiés par `server`, données reçues validées, aucun secret dans le code.
- **Simplicité** : pas de code inutile, répété ou hors de la tâche.

Utiliser aussi le skill `code-review` s'il est disponible.

## 2. Lancer les contrôles automatiques

Lint, types, tests et build de chaque partie modifiée, puis `docker compose --env-file .env.example config --quiet`.

## 3. Contrôler les critères de fin

Tester chaque critère séparément et noter le résultat observé. Cocher uniquement ceux qui réussissent.

## 4. Contrôler l'interface

À faire si `store` ou `admin` a changé. Lancer l'application et l'utiliser dans un navigateur. Si l'utilisateur a déjà lancé le projet, utiliser ses adresses et ne pas arrêter ses programmes.

| Contrôle | À regarder |
| --- | --- |
| Parcours | L'action principale fonctionne du début à la fin |
| États | Chargement, liste vide, erreur, succès, bouton désactivé |
| Mobile | 375 px, 768 px et 1280 px : rien ne déborde, le texte reste lisible, les boutons se touchent facilement |
| Expérience | Textes clairs, action suivante évidente, erreur qui explique comment la corriger |
| Accessibilité | Utilisable au clavier, focus visible, champs nommés, contrastes suffisants |
| Navigation | Adresse directe, rechargement et bouton retour |
| Console | Aucune erreur |

Regarder des captures aux trois largeurs, car certains défauts ne se voient pas dans le code.

## 5. Traiter les problèmes

- Problème dans la tâche : le corriger, ajouter un test si c'est utile, puis refaire les contrôles touchés.
- Problème trop important pour une simple correction : remettre la tâche à « In progress », noter ce qui manque et s'arrêter.
- Comportement non prévu par les règles métier : demander à l'utilisateur.

## 6. Conclure

Remplir la section « Vérification » de la tâche : date, contrôles faits, problèmes trouvés et corrigés, contrôles impossibles. Si tous les critères réussissent, passer la tâche à « Verified » et commiter sur la branche.

Donner à l'utilisateur le verdict, puis les problèmes trouvés. La suite est `/finalize-task Txx`.
