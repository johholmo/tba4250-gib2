import { Link } from 'react-router-dom';
import "./confirmation.css";

const Confirmation = () => {
  return (
    <div className="confirmation-container">
      <div className="confirmation-box">
        <h1 className="confirmation-title">Annonsen er publisert!</h1>
        <p className="text"> Du finner den igjen på profilensiden din</p>
        <div className="button-group">
          <Link to="/newObject" className="btn">Ny annonse</Link>
          <Link to="/" className="btn">Tilbake til hjemsiden</Link>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
