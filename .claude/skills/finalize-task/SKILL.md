---
name: finalize-task
description: Finalise une tâche vérifiée de Butcher Shop (T01, T02…) avec un dernier contrôle, la fusion dans main, puis la vérification des sites en ligne sur Cloudflare. Lancé uniquement par l'utilisateur.
argument-hint: <numéro, par exemple T01>
disable-model-invocation: true
---

# Finaliser une tâche

Tâche : $ARGUMENTS

En lançant ce skill, l'utilisateur autorise pour cette tâche le push de sa branche, la pull request et la fusion dans `main`, qui met les sites en ligne. Cette autorisation vaut seulement si tous les contrôles réussissent. Au premier échec, s'arrêter avant la fusion et expliquer le problème.

Si le numéro manque, prendre la tâche « Verified » qui n'est pas encore fusionnée. S'il y en a plusieurs, demander laquelle.

## 1. Dernier contrôle

- La tâche est « Verified », tous ses critères de fin sont cochés et aucune question métier n'est ouverte.
- Tout est commité sur la branche de la tâche. Y intégrer la dernière version de `main`.
- Le lint, les types, les tests, le build et la configuration Docker Compose réussissent.
- Relire une dernière fois les différences avec `main` : règles respectées, code bien placé, documents à jour, aucun secret ni fichier oublié.

Si quelque chose doit être corrigé, remettre la tâche à « In progress », noter la raison et s'arrêter. Une correction faite ici n'aurait pas été vérifiée.

## 2. Fusionner

1. Pousser la branche et ouvrir une pull request vers `main`, avec un résumé et le lien vers la tâche.
2. Attendre que toutes les vérifications GitHub réussissent. Ne pas fusionner avec une vérification en échec ou en attente.
3. Fusionner avec `gh pr merge --squash`, pour garder un commit par tâche.

## 3. Contrôler le déploiement

1. Trouver l'exécution GitHub Actions du commit fusionné sur `main` et attendre sa fin.
2. Vérifier que le job « Déployer » de chaque site a réussi.
3. Lire l'adresse de chaque site dans le journal de son job de déploiement : `gh run view --job <id> --log`, ligne contenant `workers.dev`.

## 4. Contrôler les sites en ligne

Ouvrir `store` et `admin` en production, même si un seul a changé :

- le site répond et affiche la nouvelle version, pas l'ancienne ;
- ce que la tâche apporte fonctionne comme prévu ;
- une adresse interne ouverte directement fonctionne ;
- l'affichage est correct sur ordinateur et à 375 px, sans erreur dans la console.

Ne pas créer, modifier ou supprimer de vraies données en production. Si un contrôle l'exige, demander à l'utilisateur.

**En cas de problème en ligne** : garder le statut « Verified », décrire ce qui ne marche pas et proposer soit une correction, soit un retour à la version précédente. Attendre la réponse de l'utilisateur.

## 5. Conclure

Selon le résultat :

- **Tout est en ligne et contrôlé** : passer la tâche à « Published ».
- **Une partie n'a pas encore d'hébergement**, comme `server` ou la base de données : garder « Verified » et noter « Fusionnée, en attente d'hébergement ». Écrire « Published » serait faux.

Commiter cette mise à jour du suivi sur `main` avec `[skip ci]` dans le message, pour ne pas relancer un déploiement identique, puis pousser.

Donner à l'utilisateur le statut final, les liens de la pull request et des sites, et ce qui a été contrôlé en ligne.
