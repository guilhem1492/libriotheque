import "./components.css";
import { Link } from "react-router-dom";
import { handleBookCoverError } from "../data/catalog";

const EbookCard = ({ ebooks }) => {
  return (
    <div className="ebooks-list">
      {ebooks.map((ebook) => {
        return (
          <Link key={ebook.id} to={`/ebooks/${ebook.id}`}>
            <div className="card">
              {!ebook.authors.length ? <p></p> : <p>{ebook.authors[0].name}</p>}
              <img
                src={ebook.formats["image/jpeg"]}
                alt={ebook.title}
                width="180"
                height="270"
                loading="lazy"
                decoding="async"
                onError={handleBookCoverError}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default EbookCard;
