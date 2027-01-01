# T13 : Ouvrir la démo au public

## Que construisons-nous ?

Les derniers contrôles avant de partager l'adresse : parcours complet testé automatiquement, sécurité, sauvegarde et surveillance.

## Quel est le problème ?

Chaque partie a été testée seule. Rien ne prouve que tout fonctionne ensemble, ni qu'une panne sera remarquée.

## Pourquoi est-ce un problème ?

- Un client qui rencontre une erreur ne prévient pas : il part.
- Une fois des inconnus inscrits, une perte de données ou une fuite concerne de vraies personnes.

## Périmètre

| Partie | Concernée | Ce qui change |
| --- | --- | --- |
| `server` | Oui | Contrôles de sécurité et de charge, corrections si besoin |
| `store` | Oui | En-têtes de sécurité, contenu final |
| `admin` | Oui | En-têtes de sécurité |

**Dépend de** : [T09](T09-commander-dans-store.md), [T10](T10-gerer-le-catalogue-dans-admin.md), [T11](T11-gerer-le-stock-dans-admin.md) et [T12](T12-aider-et-supprimer-un-compte.md).

**Non inclus** : un nom de domaine, l'hébergement payant et les statistiques (T14).

**Règles appliquées** :

- Métier : `VIS-5`, `VIS-6`, et toutes les règles du parcours de commande
- Technique : `AUT-8`, `AUT-10`, `AUT-11`, `AUT-12`, `DT-27`, `DT-30`, `DT-32`

## Décisions prises

| Question | Décision | Raison |
| --- | --- | --- |
| Où lancer les tests du parcours ? | Dans GitHub Actions, sur une base temporaire | Aucune fausse commande en production |
| Comment remarquer une panne ? | Un contrôle automatique par jour depuis GitHub Actions, qui envoie un e-mail en cas d'échec | Gratuit, et sans réveiller `server` en permanence. À savoir : GitHub arrête ces contrôles après 60 jours sans activité dans un dépôt public |
| Comment sauvegarder ? | Un instantané Neon avant chaque migration, et une copie chiffrée chaque semaine sur la machine du responsable | Neon gratuit ne revient que 6 heures en arrière. Une copie dans GitHub serait publique, car le dépôt l'est |
| Combien de visiteurs supporter ? | 20 personnes en même temps, mesuré en développement | Réaliste pour une démonstration gratuite |
| Faut-il apparaître dans les moteurs de recherche ? | Non au début | Un vrai acheteur pourrait croire à une vraie boucherie |

## Étapes

- [ ] 1. Écrire avec Playwright le parcours complet : inscription, commande, préparation, retrait, sur ordinateur et sur mobile.
- [ ] 2. Ajouter les parcours de refus : viande épuisée entre-temps, prix changé, annulation.
- [ ] 3. Ajouter ces tests à GitHub Actions, avant tout déploiement.
- [ ] 4. Ajouter les en-têtes de sécurité à `store` et `admin`.
- [ ] 5. Faire une revue de sécurité de tout le projet et corriger les problèmes trouvés.
- [ ] 6. Mesurer 20 visiteurs simultanés en développement et corriger les lenteurs.
- [ ] 7. Ajouter le contrôle quotidien.
- [ ] 8. Écrire la procédure de sauvegarde et de panne, puis essayer une restauration complète.
- [ ] 9. Relire tous les textes des deux sites et la page « Données personnelles ».
- [ ] 10. **Responsable du projet** : passer une commande de test en ligne depuis son téléphone, puis donner son accord pour partager l'adresse.

## Critères de fin

- [ ] Le parcours complet réussit dans GitHub Actions, sur ordinateur et sur mobile.
- [ ] Si ce parcours échoue, rien n'est déployé.
- [ ] La revue de sécurité ne laisse aucun problème important ouvert.
- [ ] Avec 20 visiteurs simultanés, 95 % des réponses arrivent en moins d'une seconde et le stock reste juste.
- [ ] Une sauvegarde a été restaurée dans une base vide, et `server` fonctionne avec elle.
- [ ] Une panne volontaire déclenche bien un e-mail.
- [ ] Les pages principales n'ont aucun défaut d'accessibilité détecté automatiquement.
- [ ] Une commande faite en ligne depuis un téléphone est préparée puis retirée dans `admin`.
- [ ] Le responsable du projet a donné son accord.
- [ ] Le lint, les types et les tests réussissent dans GitHub Actions.

## Questions ouvertes

Aucune.

## Vérification

Remplie par le skill `verify-task`.

## Historique

| Date | Statut | Note |
| --- | --- | --- |
| 2027-01-01 | To do | Planning écrit |
