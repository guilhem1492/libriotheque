# Libriothèque

Bibliothèque numérique proposant plus de 3600 ebooks gratuits, en langue française, à télécharger. Vous pouvez chercher des livres en saisissant un titre ou le nom d'un auteur dans la barre de recherche. Les ebooks sont disponibles en trois formats : HTML, EPUB et MOBI. Les données sont fournies par l'API de Gutenberg.org. Le site est conçu pour tous les écrans, du mobile 5 pouces au PC ou Mac de plus de 20 pouces.

# Démo

https://guilhem1492.github.io/libriotheque

# Stack technique

React, JavaScript, HTML5 & CSS3, Axios.

# Source

JSON web API for Project Gutenberg ebook metadata :
https://gutendex.com/

# Déploiement Vercel et GitHub Pages

Les appels à Gutendex passent par la fonction Vercel `api/gutendex.js`, qui met
en cache les réponses réussies pendant cinq minutes. Le site GitHub Pages utilise
`https://libriotheque.vercel.app/api/gutendex` ; l'application hébergée sur Vercel
utilise `/api/gutendex`. En développement local, les appels vont directement à
Gutendex.

La fonction autorise les origines GitHub Pages, Vercel et localhost:5173. Si le
domaine de production change, mettez à jour les origines autorisées dans
`api/gutendex.js`.
