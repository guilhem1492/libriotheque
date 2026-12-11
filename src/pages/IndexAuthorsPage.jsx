import "./pages.css";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SearchAuthorsBar from "../components/SearchAuthorsBar";
import { getBookCatalog } from "../data/catalog";

const excludedAuthors = new Set(["Unknown", "Various", "Anonymous"]);
const authorIndexScrollKey = "libriotheque-author-index-scroll";
const authorIndexHistoryKey = "libriotheque-author-index-history";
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

function getHistoryEntryId() {
  return String(
    window.history.state?.key ?? window.history.state?.idx ?? "",
  );
}

function translateAuthorRoles(name) {
  return name.replace(/\[([^\]]+)\]/g, (annotation, role) => {
    const translation = roleTranslations.get(role.trim().toLowerCase());
    return translation ? `[${translation}]` : annotation;
  });
}

function getAuthorDisplay(author) {
  const lifespan = author.name.match(
    /(?:^|,\s*|\s+|\()([0-9]{1,4}\??(?:\s+BCE)?)\s*[-–—]\s*([0-9]{1,4}\??(?:\s+BCE)?)?/,
  );
  let name = lifespan
    ? author.name.replace(lifespan[0], "").trim().replace(/,\s*$/, "")
    : author.name;

  if (lifespan?.[0].startsWith("(")) {
    name = name
      .replace(/^\s*:\s*/, ": ")
      .replace(/\)\s*$/, "")
      .replace(/\s+:/, ":");
  }
  name = name.trim();

  const leadingRoles = name.match(/^((?:\[[^\]]+\]\s*)+)(.+)$/);

  if (leadingRoles) {
    name = `${leadingRoles[2].trim()} ${leadingRoles[1].trim()}`;
  }

  return {
    name: translateAuthorRoles(name),
    birthYear: author.birth_year ?? lifespan?.[1],
    deathYear: author.death_year ?? lifespan?.[2],
  };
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
    if (fetching) {
      return;
    }

    const savedScroll = sessionStorage.getItem(authorIndexScrollKey);
    const savedHistoryIndex = sessionStorage.getItem(authorIndexHistoryKey);

    sessionStorage.removeItem(authorIndexScrollKey);
    sessionStorage.removeItem(authorIndexHistoryKey);

    const currentHistoryEntryId = getHistoryEntryId();

    if (
      savedScroll !== null &&
      savedHistoryIndex === currentHistoryEntryId &&
      Number.isFinite(Number(savedScroll))
    ) {
      window.requestAnimationFrame(() => window.scrollTo(0, Number(savedScroll)));
    }
  }, [fetching]);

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
          getAuthorDisplay(a).name.localeCompare(getAuthorDisplay(b).name),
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

      {filteredAuthors.map((author) => {
        const display = getAuthorDisplay(author);

        return (
          <Link
            to={`/ebooks/?search=${encodeURIComponent(author.name)}`}
            key={author.name}
            onClick={() => {
              sessionStorage.setItem(
                authorIndexScrollKey,
                String(window.scrollY),
              );
              sessionStorage.setItem(
                authorIndexHistoryKey,
                getHistoryEntryId(),
              );
              window.scrollTo(0, 0);
            }}
          >
            <p id="author-line">
              {display.name} ({display.birthYear ?? "?"} –{" "}
              {display.deathYear ?? "?"})
            </p>
          </Link>
        );
      })}
    </div>
  );
};

export default IndexAuthorsPage;
