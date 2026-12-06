import "./pages.css";
import { useState, useEffect } from "react";
import EbookCard from "../components/EbookCard";
import { createGutendexUrl } from "../api/gutendex";

const apiUrl = createGutendexUrl({ languages: "fr" });

function HomePage({ setSearchBarDisplay }) {
  const [homepagefetching, setHomepageFetching] = useState(true);
  const [popularEbooks, setPopularEbooks] = useState([]);

  const getMostPopularEbooks = async () => {
    try {
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
      }

      const data = await response.json();
      const ebooks = data.results.filter(
        (ebook) =>
          ebook.formats["image/jpeg"] && ebook.formats["application/epub+zip"],
      );

      const randomNum = Math.floor(Math.random() * 22);
      setPopularEbooks(ebooks.slice(randomNum, randomNum + 8));
    } catch (error) {
      console.error(error);
    } finally {
      setHomepageFetching(false);
    }
  };

  useEffect(() => {
    setSearchBarDisplay("display");
    getMostPopularEbooks();
  }, []);

  return (
    <div>
      <h1>Bienvenue à la LIBRIOTHÈQUE</h1>
      <p id="intro">
        Bibliothèque numérique proposant plus de 3600 ebooks gratuits, en
        français, à télécharger.
      </p>

      {homepagefetching && <p className="loading">Chargement...</p>}

      <EbookCard ebooks={popularEbooks} />
    </div>
  );
}

export default HomePage;
