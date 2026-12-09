import "./pages.css";
import { useState, useEffect } from "react";
import EbookCard from "../components/EbookCard";
import { getBookCatalog } from "../data/catalog";

function HomePage({ setSearchBarDisplay }) {
  const [homepageFetching, setHomepageFetching] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [popularEbooks, setPopularEbooks] = useState([]);

  useEffect(() => {
    let active = true;
    setSearchBarDisplay("display");

    getBookCatalog()
      .then((ebooks) => {
        if (!active) {
          return;
        }

        const eligibleEbooks = ebooks.filter(
          (ebook) =>
            !ebook.authors.some(
              (author) =>
                author.name === "Various" || author.name === "Anonymous",
            ),
        );
        const maxStart = Math.max(0, eligibleEbooks.length - 8);
        const randomStart = Math.floor(Math.random() * (maxStart + 1));
        setPopularEbooks(eligibleEbooks.slice(randomStart, randomStart + 8));
      })
      .catch((error) => {
        if (active) {
          console.error(error);
          setCatalogError(true);
        }
      })
      .finally(() => {
        if (active) {
          setHomepageFetching(false);
        }
      });

    return () => {
      active = false;
    };
  }, [setSearchBarDisplay]);

  return (
    <div>
      <h1>Bienvenue à la LIBRIOTHÈQUE</h1>
      <p id="intro">
        Bibliothèque numérique proposant plus de 4000 ebooks gratuits, en
        français, à télécharger.
      </p>

      {homepageFetching && <p className="loading">Chargement...</p>}

      {catalogError && (
        <p className="no-results" role="alert">
          Le catalogue n’a pas pu être chargé.
        </p>
      )}

      <EbookCard ebooks={popularEbooks} />
    </div>
  );
}

export default HomePage;
