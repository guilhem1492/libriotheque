let catalogPromise;

export const bookCoverFallbackUrl = `${import.meta.env.BASE_URL}images/bookshelf.svg`;

export function getBookCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(`${import.meta.env.BASE_URL}books-fr.json`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP : ${response.status}`);
        }

        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.books)) {
          throw new Error("Le catalogue local est invalide.");
        }

        return data.books;
      })
      .catch((error) => {
        catalogPromise = null;
        throw error;
      });
  }

  return catalogPromise;
}

function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function searchBookCatalog(books, query) {
  const terms = normalizeText(query).trim().split(/\s+/).filter(Boolean);

  if (!terms.length) {
    return [];
  }

  return books.filter((book) => {
    const searchableText = normalizeText(
      `${book.title} ${book.authors.map((author) => author.name).join(" ")}`,
    );

    return terms.every((term) => searchableText.includes(term));
  });
}

export function handleBookCoverError(event) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied) {
    return;
  }

  image.dataset.fallbackApplied = "true";
  image.src = bookCoverFallbackUrl;
}
