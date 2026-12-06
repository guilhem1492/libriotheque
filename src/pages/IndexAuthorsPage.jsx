import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SearchAuthorsBar from "../components/SearchAuthorsBar";
import { getBookCatalog } from "../data/catalog";

const excludedAuthors = new Set(["Unknown", "Various", "Anonymous"]);
const roleTranslations = new Map([
  ["adapter", "Adaptateur"],
  ["annotator", "Annotateur"],
  ["arranger", "Arrangeur"],
  ["artist", "Artiste"],
  ["author of introduction, etc.", "Auteur de l’introduction, etc."],
  ["commentator", "Commentateur"],
  ["compiler", "Compilateur"],
  ["composer", "Compositeur"],
  ["contributor", "Contributeur"],
  ["dubious author", "Auteur incertain"],
  ["editor", "Éditeur"],
  ["engraver", "Graveur"],
  ["illustrator", "Illustrateur"],
  ["librettist", "Librettiste"],
  ["other", "Autre"],
  ["photographer", "Photographe"],
  ["publisher", "Éditeur"],
  ["translator", "Traducteur"],
]);

function translateAuthorRoles(name) {
  return name.replace(/\[([^\]]+)\]/g, (annotation, role) => {
    const translation = roleTranslations.get(role.trim().toLowerCase());
    return translation ? `[${translation}]` : annotation;
  });
}

const IndexAuthorsPage = ({ setSearchBarDisplay }) => {
  const [authors, setAuthors] = useState([]);
  const [authorQuery, setAuthorQuery] = useState("");
  const [fetching, setFetching] = useState(true);
  const [catalogError, setCatalogError] = useState(false);

  useEffect(() => {
    setSearchBarDisplay("notDisplay");
  }, [setSearchBarDisplay]);

  useEffect(() => {
    let active = true;

    getBookCatalog()
      .then((books) => {
        const authorsByName = new Map();

        books.forEach((book) => {
          book.authors.forEach((author) => {
            if (!excludedAuthors.has(author.name)) {
              authorsByName.set(author.name, author);
            }
          });
        });

        const allAuthors = [...authorsByName.values()].sort((a, b) =>
          translateAuthorRoles(a.name).localeCompare(
            translateAuthorRoles(b.name),
          ),
        );

        if (active) {
          setAuthors(allAuthors);
        }
      })
      .catch((error) => {
        if (active) {
          console.error(error);
          setCatalogError(true);
        }
      })
      .finally(() => {
        if (active) {
          setFetching(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredAuthors = useMemo(() => {
    const query = authorQuery.trim().toLowerCase();
    return authors.filter(
      (author) =>
        translateAuthorRoles(author.name).toLowerCase().includes(query) ||
        author.name.toLowerCase().includes(query),
    );
  }, [authors, authorQuery]);

  return (
    <div>
      <SearchAuthorsBar setSearchQuery={setAuthorQuery} />

      <h2 id="index-title">Index des auteurs</h2>

      {fetching && <p className="loading">Chargement...</p>}
      {catalogError && (
        <p className="no-results" role="alert">
          Le catalogue n’a pas pu être chargé.
        </p>
      )}

      {!fetching && !catalogError && !filteredAuthors.length && (
        <p className="no-results">
          Aucun nom d'auteur(e) ne correspond à votre recherche.
        </p>
      )}

      {filteredAuthors.map((author) => (
        <Link
          to={`/ebooks/?search=${encodeURIComponent(author.name)}`}
          key={author.name}
        >
          <p id="author-line">
            {translateAuthorRoles(author.name)} ({author.birth_year ?? "?"} –{" "}
            {author.death_year ?? "?"})
          </p>
        </Link>
      ))}
    </div>
  );
};

export default IndexAuthorsPage;
