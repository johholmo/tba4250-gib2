import { Link, useLocation } from "react-router-dom";
import "./confirmation.css";

const Confirmation = () => {
  const location = useLocation();
  const message = location.state?.message || "Annonsen er publisert!";
  const description = location.state?.description || "Du finner den igjen på profilensiden din.";

  return (
    <div className="confirmation-container">
      <div className="confirmation-box">
        <h1 className="confirmation-title">{message}</h1>
        <p className="text">{description}</p>
        <div className="button-group">
          <Link to="/newObject" className="btn">Ny annonse</Link>
          <Link to="/profile" className="btn">Min profil</Link>
          <Link to="/" className="btn">Tilbake til hjemsiden</Link>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
