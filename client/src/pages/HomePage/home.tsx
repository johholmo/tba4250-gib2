import "./home.css";
import Map from "../../components/Map"; // Adjust the import path as necessary
import Slidercard from "../../components/Slidercard";

const Home = () => {
  return (
    <div className="home-container">
      <div className="object-search">
        <div className="object-info">
          <button className="search-button">Søk etter utleieobjekter</button>
        </div>
        <div className="object-sliders">
          <Slidercard />
        </div>
      </div>
      <div className="content">
        <div className="map-container">
          <Map />
        </div>
        <div className="product-results">
          <h2>Produkter</h2>
        </div>
      </div>
    </div>
  );
};

export default Home;
