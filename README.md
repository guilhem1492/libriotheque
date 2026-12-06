# Libriothèque

Bibliothèque numérique proposant plus de 4 000 ebooks gratuits en français. Vous pouvez rechercher un livre par son titre ou le nom d’un auteur. Les ebooks sont disponibles en trois formats : HTML, EPUB et MOBI. L’application est conçue pour tous les écrans, du mobile au PC.

# Démo

https://libriotheque.vercel.app/

https://guilhem1492.github.io/libriotheque

# Stack technique

React, JavaScript, Vite, HTML5 et CSS3.

# Catalogue local

L’application charge les métadonnées depuis le fichier JSON local
[public/books-fr.json](public/books-fr.json), déployé avec le site. Les recherches
ne font donc pas de requêtes directes à l’API Gutendex. Les couvertures et les
fichiers des livres restent hébergés par Project Gutenberg.

Le catalogue est généré depuis le
[flux CSV officiel de Project Gutenberg](https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz),
mis à jour chaque semaine par Project Gutenberg.

Pour régénérer le catalogue manuellement :

```bash
npm run catalog:update
```

Le workflow GitHub Actions synchronise automatiquement le catalogue chaque
semaine sur les branches `guilhem` et `gh-pages`.

# Source

Catalogue officiel de Project Gutenberg :
https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz
