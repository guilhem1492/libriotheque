import "./pages.css";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { createGutendexUrl } from "../api/gutendex";

function EbookDetailsPage({ setSearchBarDisplay }) {
  const [detailsFetching, setDetailsFetching] = useState(true);
  const [foundEbook, setFoundEbook] = useState(null);
  const { ebookId } = useParams();

  //console.log(ebookId);

  const apiUrl = createGutendexUrl({ ids: ebookId });

  useEffect(() => {
    setSearchBarDisplay("display");

    fetch(apiUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP : ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        //console.log(data); // Vérifie notamment data.results
        setFoundEbook(data.results[0] ?? null);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        setDetailsFetching(false);
      });
  }, [apiUrl]);

  return (
    <div className="ebook-details">
      {detailsFetching && <p className="loading">Chargement...</p>}
      {foundEbook?.id && (
        <div key={foundEbook.id} className="card-details">
          <div>
            <h2>{foundEbook.title}</h2>

            {!foundEbook.authors.length ? (
              <p></p>
            ) : (
              <p>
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
          <img src={foundEbook.formats["image/jpeg"]} alt={foundEbook.title} />
        </div>
      )}
    </div>
  );
}

export default EbookDetailsPage;
