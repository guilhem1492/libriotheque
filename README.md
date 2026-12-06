# Libriothèque

Bibliothèque numérique proposant plus de 3600 ebooks gratuits, en langue française, à télécharger. Vous pouvez chercher des livres en saisissant un titre ou le nom d'un auteur dans la barre de recherche. Les ebooks sont disponibles en trois formats : HTML, EPUB et MOBI. Les données sont fournies par l'API de Gutenberg.org. Le site est conçu pour tous les écrans, du mobile 5 pouces au PC ou Mac de plus de 20 pouces.

# Démo

https://guilhem1492.github.io/libriotheque

# Stack technique

React, JavaScript, HTML5 & CSS3, Axios.

# Catalogue local

L’application utilise un catalogue statique de métadonnées françaises, ce qui
permet de chercher des livres sans attendre une réponse de l’API Gutendex. Les
couvertures et les fichiers de livres restent hébergés par Project Gutenberg.
Le catalogue est généré depuis le [flux CSV officiel](https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz),
mis à jour chaque semaine par Project Gutenberg.

Pour régénérer le catalogue manuellement :

```bash
npm run catalog:update
```

Le workflow GitHub Actions synchronise le catalogue chaque semaine sur
`guilhem` et `gh-pages`. Comme la branche par défaut du dépôt est `master`, le
workflow doit être intégré à `master` pour que la planification soit activée.

# Source

JSON web API for Project Gutenberg ebook metadata :
https://gutendex.com/
