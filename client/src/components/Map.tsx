import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapProps {
  latitude: number | null;
  longitude: number | null;
  markers?: { latitude: number; longitude: number; title?: string; price?: number }[];
  route?: any; // Route GeoJSON
  startMarker?: { latitude: number; longitude: number; title?: string };
}

const Map = ({ latitude, longitude, markers = [], route }: MapProps) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude ?? 0, latitude ?? 0],
      zoom: 12,
    });

    mapRef.current = map;

    map.on("load", () => {
      setMapLoaded(true);
    });

    return () => map.remove();
  }, [latitude, longitude]);

  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;
    const map = mapRef.current;
  
    let activePopup: mapboxgl.Popup | null = null; // Keep track of the active popup
  
    markers.forEach((marker) => {
      const priceText = marker.price !== undefined && marker.price !== null ? `${marker.price} kr` : "Ukjent pris";
  
      const popupContent = document.createElement("div");
      popupContent.innerHTML = `<div style="
        text-align: center;
        min-width: 120px;
      ">
        <h3 style="
          font-size: 16px;
          font-weight: bold;
          margin: 0;
          color: #333;
        ">${marker.title}</h3>
        <p style="
          font-size: 14px;
          color: #007bff;
          margin: 5px 0 0;
        ">Pris: ${priceText}</p>
      </div>`;
  
      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 15,
      }).setDOMContent(popupContent);
  
      const mapMarker = new mapboxgl.Marker({ color: "red" })
        .setLngLat([marker.longitude, marker.latitude])
        .addTo(map);
  
      // Show popup on hover
      mapMarker.getElement().addEventListener("mouseenter", () => {
        if (!activePopup) {
          popup.setLngLat([marker.longitude, marker.latitude]).addTo(map);
        }
      });
  
      // Hide popup on mouse leave
      mapMarker.getElement().addEventListener("mouseleave", () => {
        if (activePopup !== popup) {
          popup.remove();
        }
      });
  
      // Keep popup open on click, and close previous one
      mapMarker.getElement().addEventListener("click", (event) => {
        event.stopPropagation(); 
        if (activePopup) {
          activePopup.remove();
        }
        activePopup = popup;
        popup.setLngLat([marker.longitude, marker.latitude]).addTo(map);
      });
    });
  
    // Close popup when clicking elsewhere on the map
    map.on("click", () => {
      if (activePopup) {
        activePopup.remove();
        activePopup = null;
      }
    });
  
  }, [markers, mapLoaded]);
  
  
  
  

  useEffect(() => {
    if (!mapRef.current || !mapLoaded || !route) return;
    const map = mapRef.current;

    if (map.getSource("route")) {
      map.removeLayer("route-layer");
      map.removeSource("route");
    }

    map.addSource("route", {
      type: "geojson",
      data: route,
    });

    map.addLayer({
      id: "route-layer",
      type: "line",
      source: "route",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: { "line-color": "#007bff", "line-width": 5 },
    });
  }, [route, mapLoaded]);

  return <div ref={mapContainerRef} style={{ width: "100%", height: "400px", borderRadius: "8px" }} />;
};

export default Map;
