# Stock

## Mouvements

Le stock ne change que par un mouvement, qui garde la trace de la raison et de l'auteur.

| Raison | Nom technique | Effet | Origine |
| --- | --- | --- | --- |
| Réception | `restock` | Augmente | Administrateur |
| Commande | `order` | Diminue | Automatique |
| Annulation | `cancellation` | Augmente | Automatique |
| Perte | `loss` | Diminue | Administrateur |
| Correction | `correction` | Augmente ou diminue | Administrateur, après un inventaire |

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| STK-1 | L'administrateur gère le stock. | Décidé |
| STK-2 | Le stock est suivi en poids, pour chaque variante. | Décidé |
| STK-3 | Chaque changement de stock crée un mouvement. Un mouvement ne se modifie pas et ne se supprime pas. | Décidé |
| STK-4 | Le stock n'est jamais négatif. | Décidé |
| STK-5 | Le stock baisse dès que la commande est passée, pour ne pas vendre deux fois la même viande. | Décidé |
| STK-6 | Une commande annulée remet sa viande en stock. Si elle n'est plus vendable, l'administrateur enregistre ensuite une perte. | Décidé |
| STK-7 | Chaque variante a un seuil d'alerte, de 5 kg par défaut. Sous ce seuil, elle est en « Stock bas ». | Décidé |
| STK-8 | Une variante est « Épuisée » quand il reste moins de 250 g, le poids minimum d'une commande. | Décidé |

## Critères d'acceptation

- **STK-3** : le stock d'une variante est toujours égal à la somme de ses mouvements.
- **STK-4** : s'il reste 1 kg et que deux clients commandent 1 kg au même moment, une seule commande est acceptée.
- **STK-6** : annuler une commande de 500 g ajoute 500 g au stock.
- **STK-7** : avec un seuil de 5 kg, une variante à 4,75 kg est en « Stock bas », mais pas une variante à 5 kg.
