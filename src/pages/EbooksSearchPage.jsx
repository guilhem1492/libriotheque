import "./pages.css";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import EbookCard from "../components/EbookCard";

const fetchPage = async (url, signal) => {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }

  return response.json();
};

const hasRequiredFormats = (ebook) =>
  ebook.formats["image/jpeg"] && ebook.formats["application/epub+zip"];

function EbooksSearchPage({ setSearchBarDisplay }) {
  const [ebooks, setEbooks] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [searchParams] = useSearchParams();
  const requestController = useRef(null);

  const apiQuery = searchParams.get("search");

  useEffect(() => {
    setSearchBarDisplay("display");

    if (!apiQuery?.trim()) {
      setEbooks([]);
      setNextPageUrl(null);
      setFetchError(false);
      setLoadMoreError(false);
      setFetching(false);
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;

    const loadEbooks = async () => {
      setFetching(true);
      setEbooks([]);
      setNextPageUrl(null);
      setFetchError(false);
      setLoadingMore(false);
      setLoadMoreError(false);

      try {
        const url = new URL("https://gutendex.com/books/");
        url.search = new URLSearchParams({
          languages: "fr",
          search: apiQuery,
        });

        const data = await fetchPage(url, controller.signal);
        setEbooks(data.results.filter(hasRequiredFormats));
        setNextPageUrl(data.next);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setFetchError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setFetching(false);
        }
      }
    };

    loadEbooks();

    return () => controller.abort();
  }, [apiQuery, setSearchBarDisplay]);

  const handleLoadMore = async () => {
    const controller = requestController.current;
    if (!nextPageUrl || !controller || loadingMore) {
      return;
    }

    setLoadingMore(true);
    setLoadMoreError(false);

    try {
      const data = await fetchPage(nextPageUrl, controller.signal);
      if (controller.signal.aborted) {
        return;
      }

      setEbooks((currentEbooks) => [
        ...currentEbooks,
        ...data.results.filter(hasRequiredFormats),
      ]);
      setNextPageUrl(data.next);
    } catch (error) {
      if (!controller.signal.aborted) {
        console.error(error);
        setLoadMoreError(true);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false);
      }
    }
  };

  return (
    <div>
      {fetching && <p className="loading">Chargement...</p>}

      {!fetching && fetchError && (
        <p className="no-results" role="alert">
          Une erreur est survenue pendant le chargement des ebooks.
        </p>
      )}

      {!fetching && !fetchError && !ebooks.length && !nextPageUrl && (
        <p className="no-results">
          Aucun ebook ne correspond à votre recherche.
        </p>
      )}

      <EbookCard ebooks={ebooks} />

      {loadMoreError && (
        <p className="no-results" role="alert">
          Une erreur est survenue pendant le chargement des résultats suivants.
        </p>
      )}

      {nextPageUrl && (
        <button
          className="more-results-button"
          onClick={handleLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Chargement..." : "Afficher plus de résultats"}
        </button>
      )}
    </div>
  );
}

export default EbooksSearchPage;
