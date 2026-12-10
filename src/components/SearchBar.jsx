import "./components.css";
import { useState, useContext } from "react";
import { ThemeContext } from "./../context/theme.context";
import { Link, useNavigate, useLocation } from "react-router-dom";
import BackButton from "../components/BackButton";
import useHideOnScroll from "../hooks/useHideOnScroll";

const SearchBar = ({ searchBarDisplay }) => {
  const [input, setInput] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isHidden = useHideOnScroll();

  const handleChange = (e) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      navigate(
        `/ebooks/?${new URLSearchParams({
          search: input.trim(),
        })}`,
      );
      setInput("");
    }
  };

  if (searchBarDisplay === "notDisplay") {
    return null;
  } else {
    return (
      <div className={"search-bar " + theme + (isHidden ? " is-hidden" : "")}>
        <BackButton />

        {location.pathname === "/" ? (
          <h2 className="libriotheque">Libriothèque</h2>
        ) : (
          <Link id="libriotheque-link" to="/">
            Libriothèque
          </Link>
        )}

        <div id="search-container">
          <Link id="index" to="/index">
            Index
          </Link>
          <form id="search-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="search-input">
              Rechercher un livre ou un auteur
            </label>
            <input
              id="search-input"
              type="text"
              placeholder="Titre ? Auteur(e) ?"
              onChange={handleChange}
              value={input}
            />
            <button id="search-button" type="submit">
              🔎
            </button>
          </form>

          <button className="theme-btn" onClick={toggleTheme}>
            {theme === "light" ? "🌙" : "🔆"}
          </button>
        </div>
      </div>
    );
  }
};

export default SearchBar;
