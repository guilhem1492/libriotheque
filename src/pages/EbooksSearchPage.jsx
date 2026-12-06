import "./pages.css";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import EbookCard from "../components/EbookCard";
import { createGutendexUrl, getNextGutendexUrl } from "../api/gutendex";

function EbooksSearchPage({ setSearchBarDisplay }) {
  const [ebooks, setEbooks] = useState([]);
  const [nextEbooks, setNextEbooks] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [nextResults, setNextResults] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [searchParams] = useSearchParams();

  const apiQuery = searchParams.get("search");

  useEffect(() => {
    setSearchBarDisplay("display");

    if (!apiQuery?.trim()) {
      setEbooks([]);
      setNextEbooks([]);
      setNextResults(false);
      setFetchError(false);
      setFetching(false);
      return;
    }

    const controller = new AbortController();

    const loadEbooks = async () => {
      setFetching(true);
      setEbooks([]);
      setNextEbooks([]);
      setNextResults(false);
      setFetchError(false);

      const fetchPage = async (url) => {
        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP : ${response.status}`);
        }

        return response.json();
      };

      const hasRequiredFormats = (ebook) =>
        ebook.formats["image/jpeg"] && ebook.formats["application/epub+zip"];

      try {
        const url = createGutendexUrl({
          languages: "fr",
          search: apiQuery,
        });

        const data = await fetchPage(url);
        setEbooks(data.results.filter(hasRequiredFormats));

        if (data.next) {
          const nextData = await fetchPage(getNextGutendexUrl(data.next));
          setNextEbooks(nextData.results.filter(hasRequiredFormats));
          setNextResults(true);
        }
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

  const handleClick = () => {
    setNextResults((current) => !current);
  };

  return (
    <div>
      {fetching && <p className="loading">Chargement...</p>}

      {!fetching && fetchError && (
        <p className="no-results" role="alert">
          Une erreur est survenue pendant le chargement des ebooks.
        </p>
      )}

      {!fetching && !fetchError && !ebooks.length && !nextEbooks.length && (
        <p className="no-results">
          Aucun ebook ne correspond à votre recherche.
        </p>
      )}

      <EbookCard ebooks={ebooks} />

      {nextEbooks.length > 0 && nextResults && (
        <button className="more-results-button" onClick={handleClick}>
          Afficher plus de résultats
        </button>
      )}

      {!nextResults && (
        <div id="more-results">
          <EbookCard ebooks={nextEbooks} />
        </div>
      )}
    </div>
  );
}

export default EbooksSearchPage;
