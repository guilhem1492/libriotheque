import "./pages.css";
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { getBookCatalog, handleBookCoverError } from "../data/catalog";

function EbookDetailsPage({ setSearchBarDisplay }) {
  const [detailsFetching, setDetailsFetching] = useState(true);
  const [foundEbook, setFoundEbook] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  const { ebookId } = useParams();

  useEffect(() => {
    let active = true;
    setSearchBarDisplay("display");
    setDetailsFetching(true);
    setFoundEbook(null);
    setCatalogError(false);

    getBookCatalog()
      .then((books) => {
        if (active) {
          setFoundEbook(
            books.find((ebook) => ebook.id === Number(ebookId)) ?? null,
          );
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
          setDetailsFetching(false);
        }
      });

    return () => {
      active = false;
    };
  }, [ebookId, setSearchBarDisplay]);

  return (
    <div className="ebook-details">
      {detailsFetching && <p className="loading">Chargement...</p>}
      {catalogError && (
        <p className="no-results" role="alert">
          Le catalogue n’a pas pu être chargé.
        </p>
      )}
      {!detailsFetching && !catalogError && !foundEbook && (
        <p className="no-results">Cet ebook est absent du catalogue.</p>
      )}
      {foundEbook?.id && (
        <div key={foundEbook.id} className="card-details">
          <div>
            <h2>{foundEbook.title}</h2>

            {!foundEbook.authors.length ? (
              <p></p>
            ) : (
              <Link
                to={`/ebooks/?search=${encodeURIComponent(
                  foundEbook.authors[0].name,
                )}`}
              >
                <p id="author-line">
                  {foundEbook.authors[0].name} (
                  {!foundEbook.authors[0].birth_year
                    ? "?"
                    : foundEbook.authors[0].birth_year}{" "}
                  –{" "}
                  {!foundEbook.authors[0].death_year
                    ? "?"
                    : foundEbook.authors[0].death_year}
                  )
                </p>
              </Link>
            )}

            {!foundEbook.translators.length ? (
              <p></p>
            ) : (
              <p>
                Traduction : {foundEbook.translators[0].name} (
                {!foundEbook.translators[0].birth_year
                  ? "?"
                  : foundEbook.translators[0].birth_year}{" "}
                –{" "}
                {!foundEbook.translators[0].death_year
                  ? "?"
                  : foundEbook.translators[0].death_year}
                )
              </p>
            )}

            <h3 className="ebook-formats">Ebook (formats) :</h3>
            <ul className="formats-list">
              <li>
                <a
                  className="button-format"
                  href={foundEbook.formats["text/html"]}
                  target="_blank"
                >
                  HTML
                </a>
              </li>
              <li>
                <a
                  className="button-format"
                  href={foundEbook.formats["application/epub+zip"]}
                  download
                >
                  EPUB
                </a>
              </li>
              <li>
                <a
                  className="button-format"
                  href={foundEbook.formats["application/x-mobipocket-ebook"]}
                  download
                >
                  MOBI
                </a>
              </li>
            </ul>
          </div>
          <img
            src={foundEbook.formats["image/jpeg"]}
            alt={foundEbook.title}
            onError={handleBookCoverError}
          />
        </div>
      )}
    </div>
  );
}

export default EbookDetailsPage;
