# Quiz présidentielle 2027

Site statique (GitHub Pages) avec deux quiz :

1. **Les lois votées depuis 2022** : tu votes sur 100 lois tirées des scrutins publics de l'Assemblée nationale, puis tu vois le vote réel de chaque groupe.
2. **Les candidats 2027** : 8 propositions par candidat déclaré, présentées sans nom. Le candidat et un extrait exact de la source s'affichent après ta réponse.

Toutes les questions et réponses sont sourcées. La méthode complète est détaillée dans `methode.html`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html`, `app.js`, `app.css` | Le quiz |
| `data.js` | Toutes les données affichées (lois, votes, candidats, propositions, sources) |
| `methode.html` | Méthode, sources, candidats inclus et exclus |
| `mentions-legales.html` | Mentions légales |
| `donnees/*.csv` | Les mêmes données en tableur, pour vérification |

Le site ne dépose aucun cookie et n'appelle aucun service extérieur : pas de polices web, pas de statistiques.

## Mettre à jour

À chaque mise à jour :
1. Modifier `data.js` : propositions, liste des candidats, et la date dans `window.UPDATED`.
2. Mettre à jour la liste des candidats inclus et exclus dans `methode.html`.
3. Régénérer les CSV de `donnees/`.
4. Faire un commit avec un message qui explique le changement : l'historique sert de journal public des corrections.

Règles pour les propositions : 8 par candidat ; sources datées de mi-2025 ou après ; extrait exact présent dans la source (à vérifier automatiquement) ; documents du candidat d'abord, presse ensuite.

## Licences

- **Code :** licence MIT (voir `LICENSE`).
- **Données compilées :** Licence Ouverte 2.0 (voir `donnees/LICENCE.md`). Ne couvre pas les extraits cités, qui appartiennent à leurs auteurs.

## Signaler une erreur

Ouvrir un signalement (« issue ») sur ce dépôt, avec le lien de la source.
