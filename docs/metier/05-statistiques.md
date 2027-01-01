# Statistiques

L'administrateur consulte ces chiffres dans `admin`. `server` les calcule à partir des commandes et du stock.

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| STA-1 | L'administrateur peut consulter les statistiques. | Décidé |
| STA-2 | Les ventes se consultent par jour, par semaine ou par mois, à l'heure de Paris. | Décidé |
| STA-3 | Une vente compte quand la commande est « Retirée », à la date du retrait. | Décidé |
| STA-4 | Les commandes annulées ne comptent jamais dans les ventes. | Décidé |

## Chiffres affichés

| Chiffre | Calcul | Période |
| --- | --- | --- |
| Chiffre d'affaires | Somme des totaux des commandes retirées | Choisie |
| Nombre de ventes | Nombre de commandes retirées | Choisie |
| Panier moyen | Chiffre d'affaires ÷ nombre de ventes | Choisie |
| Meilleures ventes | Variantes classées par poids vendu | Choisie |
| Commandes à préparer | Nombre de commandes « À préparer » | Maintenant |
| Variantes à réapprovisionner | Nombre de variantes actives sous leur seuil d'alerte | Maintenant |
| Valeur du stock | Somme de `stock × prix au kilo` | Maintenant |

## Critères d'acceptation

- **STA-3** : une commande passée lundi et retirée mardi compte dans les ventes de mardi.
- **STA-4** : annuler une commande ne change pas le chiffre d'affaires.
- Sans aucune vente sur la période, le panier moyen affiche 0 €.
