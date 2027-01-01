# Spécifications de Butcher Shop

Ce dossier décrit ce que le projet doit faire et comment il est construit. Il sert de référence : **le code suit les spécifications, pas l'inverse**.

## Méthode (Spec-Driven Development)

1. **Spécifier** : écrire ou modifier la règle dans ce dossier.
2. **Valider** : la règle passe de « Proposé » à « Décidé ».
3. **Planifier** : créer une tâche dans [tasks](tasks/README.md), avec ses étapes et ses critères de fin.
4. **Coder** : développer uniquement des règles décidées, et tenir à jour le statut de la tâche.
5. **Vérifier** : chaque critère d'acceptation devient un test, qui cite le numéro de la règle (par exemple `CMD-4`).

Si le code et une spécification se contredisent, on corrige l'un des deux avant de continuer.

## Statut des règles

| Statut | Sens |
| --- | --- |
| Décidé | Choix confirmé par le responsable du projet |
| Proposé | Suggestion à valider avant de coder |

Un numéro de règle ne change jamais et n'est jamais réutilisé.

## Documents

### Métier : ce que le système doit faire

| Document | Contenu |
| --- | --- |
| [Vision](metier/01-vision.md) | But, acteurs, rôle de chaque application, vocabulaire |
| [Catalogue](metier/02-catalogue.md) | Catégories, articles, variantes, prix au kilo |
| [Commandes](metier/03-commandes.md) | Panier, calcul du total, étapes d'une commande |
| [Stock](metier/04-stock.md) | Entrées, sorties, alertes |
| [Statistiques](metier/05-statistiques.md) | Chiffres affichés à l'administrateur |
| [Utilisateurs et accès](metier/06-utilisateurs.md) | Rôles et droits |

### Technique : comment le système est construit

| Document | Contenu |
| --- | --- |
| [Architecture](technique/architecture.md) | Applications, environnements, déploiement |
| [Structure du code](technique/structure-du-code.md) | Organisation du front-end et du back-end |
| [Base de données](technique/base-de-donnees.md) | ERD et contraintes |
| [API](technique/api.md) | Endpoints de `server` et format des réponses |
| [Authentification](technique/authentification.md) | Connexion, déconnexion, sessions |
| [Décisions techniques](technique/decisions.md) | Choix effectués et leurs raisons |

### Tâches : ce qui est à faire et où on en est

[Suivi des tâches](tasks/README.md)

## Questions ouvertes

Les questions métier sont posées au responsable du projet. Les questions techniques sont tranchées dans la tâche concernée, en suivant les décisions déjà prises.

| N° | Question | À trancher avant |
| --- | --- | --- |
| Q-1 | Où héberger gratuitement `server` et PostgreSQL ? Le plan gratuit de Cloudflare Workers ne convient pas à bcrypt ([détail](technique/architecture.md#hébergement-de-server)). | La mise en ligne de `server` |

## Questions tranchées

| N° | Question | Réponse |
| --- | --- | --- |
| Q-2 | Facture-t-on le poids commandé ou le poids pesé par le boucher ? | Le poids commandé (`CMD-3`) |
| Q-3 | Quels outils pour `server` ? | Hono, Prisma et Vitest (`DT-19`, `DT-20`, `DT-21`) |
