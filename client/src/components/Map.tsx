import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css"; // Import Mapbox CSS

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN; 

interface MapProps {
  latitude: number;
  longitude: number;
  markers?: { latitude: number; longitude: number; title?: string }[]; 
}

const Map = ({ latitude, longitude, markers = [] }: MapProps) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude, latitude],
      zoom: 14, 
    });

    // Hvis ingen markører er sendt inn, lag en standardmarkør
    if (markers.length === 0) {
      markers = [{ latitude, longitude, title: "Valgt lokasjon" }];
    }

    markers.forEach((marker) => {
      new mapboxgl.Marker({ color: "red" })
        .setLngLat([marker.longitude, marker.latitude])
        .setPopup(new mapboxgl.Popup().setText(marker.title || "Ukjent sted")) // Popup med tittel på objektet. Kan legge til mer også evt. 
        .addTo(map);
    });

    return () => map.remove();
  }, [latitude, longitude, markers]);

  return (
    <div ref={mapContainerRef} style={{ width: "100%", height: "400px", borderRadius: "8px" }} />
  );
};

export default Map;
