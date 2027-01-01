# Vision

## But

Butcher Shop permet à une boucherie de vendre de la viande à ses clients et de gérer son activité.

C'est un projet personnel de veille technique, sans but commercial.

## Acteurs

| Acteur | Ce qu'il fait |
| --- | --- |
| Client | Consulte le catalogue, commande de la viande, suit ses commandes |
| Administrateur | Gère le catalogue, le stock et les commandes, consulte les statistiques |

## Rôle de chaque application

| N° | Règle | Statut |
| --- | --- | --- |
| VIS-1 | `store` est l'application du client. | Décidé |
| VIS-2 | `admin` est l'application de l'administrateur. | Décidé |
| VIS-3 | `server` applique les règles métier, pour les deux applications. | Décidé |
| VIS-4 | `store` et `admin` peuvent afficher un calcul ou contrôler une saisie pour le confort, mais seul le résultat de `server` compte. | Décidé |

## Vocabulaire

Les mêmes mots sont utilisés dans les documents, les écrans et les échanges. Le code et la base utilisent le nom technique.

| Mot | Nom technique | Sens | Exemple |
| --- | --- | --- | --- |
| Catégorie | `category` | Famille de viande | Bœuf |
| Article | `product` | Morceau vendu, rangé dans une catégorie | Entrecôte |
| Variante | `variant` | Version d'un article, avec son prix et son stock | Entrecôte avec os |
| Commande | `order` | Ensemble de lignes demandées par un client | Commande n° 104 |
| Ligne | `order_item` | Une variante et son poids dans une commande | Entrecôte avec os, 500 g |
| Mouvement de stock | `stock_movement` | Entrée ou sortie de viande | Réception de 10 kg |

## Hors de la première version

- Paiement en ligne
- Livraison
- Promotions et codes de réduction
- Envoi d'e-mails, dont le mot de passe oublié
- Plusieurs boucheries
