# Catalogue

## Organisation

Une **catégorie** contient des **articles**. Un **article** contient des **variantes**. Le client achète une variante.

| Catégorie | Article | Variante | Prix au kilo (exemple) |
| --- | --- | --- | --- |
| Bœuf | Entrecôte | Avec os | 29,90 € |
| Bœuf | Entrecôte | Sans os | 32,90 € |
| Volaille | Filet de poulet | Standard | 13,90 € |

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| CAT-1 | La viande est vendue au kilo. | Décidé |
| CAT-2 | Le catalogue est organisé en catégories, articles et variantes. | Décidé |
| CAT-3 | Un article appartient à une seule catégorie. | Décidé |
| CAT-4 | Un article visible a au moins une variante. S'il n'existe qu'en une version, elle s'appelle « Standard ». | Décidé |
| CAT-5 | Le prix au kilo et le stock sont portés par la variante, pas par l'article. | Décidé |
| CAT-6 | Le prix au kilo est supérieur à zéro. Il est en euros, toutes taxes comprises. | Décidé |
| CAT-7 | Un article ou une variante se désactive mais ne se supprime pas, pour garder l'historique des commandes. | Décidé |
| CAT-8 | Le client ne voit que les articles et les variantes actifs. | Décidé |
| CAT-9 | Une variante épuisée reste visible, mais ne peut pas être commandée. | Décidé |
| CAT-10 | Le client voit « Disponible », « Il reste… » avec le poids commandable quand le stock est bas, ou « Épuisé ». Le stock exact n'est jamais visible quand il n'est pas bas. | Décidé |
| CAT-11 | L'administrateur choisit l'ordre des catégories. Les articles et les variantes sont par ordre alphabétique. | Décidé |
| CAT-12 | Le client ne voit pas une catégorie sans article visible. L'administrateur la voit toujours. | Décidé |

## Critères d'acceptation

- **CAT-5** : quand l'administrateur change le prix de « Entrecôte avec os », celui de « Entrecôte sans os » ne change pas.
- **CAT-6** : un prix de 0 € ou négatif est refusé.
- **CAT-7** : une ancienne commande affiche toujours une variante désactivée depuis.
- **CAT-8** : un article désactivé n'apparaît plus dans `store`, mais reste visible dans `admin`.
- **CAT-10** : avec un seuil de 5 kg, une variante à 4,1 kg affiche « Il reste 4 kg », et une variante à 6 kg affiche « Disponible ».
- **CAT-11** : si l'administrateur place « Volaille » en premier, elle est la première catégorie dans `store`.
- **CAT-12** : si tous les articles de « Veau » sont désactivés, « Veau » disparaît de `store`. Elle revient dès qu'un article est réactivé.
