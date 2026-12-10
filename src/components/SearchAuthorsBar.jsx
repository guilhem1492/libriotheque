import "./components.css";
import { useState, useContext } from "react";
import { ThemeContext } from "../context/theme.context";
import { Link } from "react-router-dom";
import BackButton from "../components/BackButton";
import useHideOnScroll from "../hooks/useHideOnScroll";

const SearchAuthorsBar = ({ setSearchQuery }) => {
  const [authorSearched, setAuthorSearched] = useState("");
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isHidden = useHideOnScroll();

  const handleChange = (e) => {
    setAuthorSearched(e.target.value);
    setSearchQuery(e.target.value);
  };

  return (
    <div className={"search-bar " + theme + (isHidden ? " is-hidden" : "")}>
      <BackButton />
      <Link id="libriotheque-link" to="/">
        <h2 className="libriotheque">Libriothèque</h2>
      </Link>
      <div id="search-container">
        <p id="index-hidden">Index</p>
        <label className="sr-only" htmlFor="search-author-input">
          Rechercher un auteur
        </label>
        <input
          id="search-author-input"
          type="text"
          placeholder="Nom de l'auteur(e) ?"
          onChange={handleChange}
          value={authorSearched}
        />

        <button className="theme-btn" onClick={toggleTheme}>
          {theme === "light" ? "🌙" : "🔆"}
        </button>
      </div>
    </div>
  );
};

export default SearchAuthorsBar;
