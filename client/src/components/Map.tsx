import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css"; // Import Mapbox CSS

mapboxgl.accessToken =
  "pk.eyJ1IjoiZ3Vyb2tyaXN0ZW5zZW4iLCJhIjoiY203bG54Y3llMGFpejJrc2F0ZjRseG05ZCJ9.30fmyvs6mo7BukGqJ-pxOw"; // Use environment variable

const Map = () => {
  const mapContainerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return; // Check if the map container is available

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [10.3951, 63.4305], // Coordinates for Trondheim [longitude, latitude]
      zoom: 12, // Adjust zoom level as needed
    });

    return () => map.remove(); // Clean up on unmount
  }, []);

  return (
    <div ref={mapContainerRef} style={{ width: "100%", height: "500px" }} />
  );
};

export default Map;
