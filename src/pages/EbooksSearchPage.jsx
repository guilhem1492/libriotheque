import "./pages.css";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import EbookCard from "../components/EbookCard";
import { getBookCatalog, searchBookCatalog } from "../data/catalog";

function EbooksSearchPage({ setSearchBarDisplay }) {
  const [ebooks, setEbooks] = useState([]);
  const [visibleCount, setVisibleCount] = useState(32);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [searchParams] = useSearchParams();

  const apiQuery = searchParams.get("search");

  useEffect(() => {
    let active = true;
    setSearchBarDisplay("display");

    if (!apiQuery?.trim()) {
      setEbooks([]);
      setVisibleCount(32);
      setFetchError(false);
      setFetching(false);
      return () => {
        active = false;
      };
    }

    setFetching(true);
    setEbooks([]);
    setVisibleCount(32);
    setFetchError(false);

    getBookCatalog()
      .then((books) => {
        if (active) {
          setEbooks(searchBookCatalog(books, apiQuery));
        }
      })
      .catch((error) => {
        if (active) {
          console.error(error);
          setFetchError(true);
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
  }, [apiQuery, setSearchBarDisplay]);

  const handleLoadMore = () => {
    setVisibleCount((currentCount) => currentCount + 32);
  };

  return (
    <div>
      {fetching && <p className="loading">Chargement...</p>}

      {!fetching && fetchError && (
        <p className="no-results" role="alert">
          Le catalogue n’a pas pu être chargé.
        </p>
      )}

      {!fetching && !fetchError && !ebooks.length && (
        <p className="no-results">
          Aucun ebook ne correspond à votre recherche.
        </p>
      )}

      <EbookCard ebooks={ebooks.slice(0, visibleCount)} />

      {visibleCount < ebooks.length && (
        <button className="more-results-button" onClick={handleLoadMore}>
          Afficher plus de résultats
        </button>
      )}
    </div>
  );
}

export default EbooksSearchPage;
