# Commandes

## Étapes d'une commande

```mermaid
stateDiagram-v2
    state "À préparer" as to_prepare
    state "Prête" as ready
    state "Retirée" as picked_up
    state "Annulée" as cancelled

    [*] --> to_prepare: le client commande
    to_prepare --> ready: l'administrateur a préparé la viande
    ready --> picked_up: le client paie et retire
    to_prepare --> cancelled
    ready --> cancelled
    picked_up --> [*]
    cancelled --> [*]
```

## Règles

| N° | Règle | Statut |
| --- | --- | --- |
| CMD-1 | L'administrateur gère les commandes. | Décidé |
| CMD-2 | Le poids se choisit par pas de 250 g, avec un minimum de 250 g. | Décidé |
| CMD-3 | Le prix d'une ligne est `prix au kilo × poids commandé`, arrondi au centime. Le total est la somme des lignes. | Décidé |
| CMD-4 | `server` recalcule le total. S'il diffère de celui que le client a vu, la commande est refusée et le client doit confirmer le nouveau prix. | Décidé |
| CMD-5 | Une commande garde les noms et les prix du moment où elle a été passée. | Décidé |
| CMD-6 | Une commande contient au moins une ligne, et une seule ligne par variante. | Décidé |
| CMD-7 | Une commande est acceptée en entier ou refusée en entier. Si une variante manque, rien n'est enregistré. | Décidé |
| CMD-8 | Il faut être connecté pour commander, mais pas pour consulter le catalogue. | Décidé |
| CMD-9 | Le client paie et retire sa commande à la boucherie. | Décidé |
| CMD-10 | Seules les étapes du schéma ci-dessus sont possibles. « Retirée » et « Annulée » sont définitives. | Décidé |
| CMD-11 | Le client peut annuler sa commande tant qu'elle est « À préparer ». L'administrateur peut aussi annuler une commande « Prête ». | Décidé |
| CMD-12 | Le client choisit son jour de retrait en commandant : du mardi au samedi, au plus tôt le lendemain et au plus tard 7 jours après, à l'heure de Paris. | Décidé |
| CMD-13 | Le client suit l'étape de ses commandes dans « Mes commandes ». Aucun e-mail n'est envoyé. | Décidé |
| CMD-14 | L'administrateur voit les commandes par jour de retrait, avec le nom et le téléphone du client. | Décidé |

## Critères d'acceptation

- **CMD-2** : 250 g et 1,5 kg sont acceptés. 0 g et 300 g sont refusés.
- **CMD-3** : 500 g à 15,90 € le kilo coûtent 7,95 €.
- **CMD-5** : si le prix augmente après la commande, le total de la commande ne change pas.
- **CMD-7** : pour un panier de deux variantes dont une épuisée, aucune commande n'est créée et aucun stock ne baisse.
- **CMD-10** : une commande « Retirée » ne peut plus devenir « Annulée ».
- **CMD-11** : un client ne peut pas annuler une commande « Prête ».
- **CMD-12** : un vendredi, le client peut choisir samedi, puis du mardi au vendredi suivants. Il ne peut choisir ni le jour même, ni dimanche, ni lundi.
- **CMD-13** : quand l'administrateur marque une commande « Prête », le client le voit en rechargeant la page.
