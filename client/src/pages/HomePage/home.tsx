import "./home.css";
import Map from "../../components/Map"; // Adjust the import path as necessary

const Home = () => {
  return (
    <div className="home-container">
      <div className="content">
        <div className="map-container">
          <Map />
        </div>
        <div className="controls-container">
          {/* Sliders and choices will go here */}
          <p>Sliders and choices will go here</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
