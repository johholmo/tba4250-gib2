import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapProps {
  latitude: number;
  longitude: number;
  markers?: { latitude: number; longitude: number; title?: string }[];
  route?: any; // Route GeoJSON
  startMarker?: { latitude: number; longitude: number; title?: string }; // Start location marker
}

const Map = ({ latitude, longitude, markers = [], route, startMarker }: MapProps) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude, latitude],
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
  
    // ✅ Remove previous markers
    map.getStyle().layers?.forEach((layer) => {
      if (layer.id.startsWith("marker")) {
        map.removeLayer(layer.id);
        map.removeSource(layer.id);
      }
    });
  
    // ✅ Add object location marker (red)
    markers.forEach((marker) => {
      new mapboxgl.Marker({ color: "red" })
        .setLngLat([marker.longitude, marker.latitude])
        .setPopup(new mapboxgl.Popup().setText(marker.title || "Objekt"))
        .addTo(map);
    });
  
    // ✅ Add user-selected location (blue marker for input or current location)
    if (startMarker) {
      new mapboxgl.Marker({ color: "blue" })
        .setLngLat([startMarker.longitude, startMarker.latitude])
        .setPopup(new mapboxgl.Popup().setText(startMarker.title || "Startadresse"))
        .addTo(map);
    }
  }, [markers, startMarker, mapLoaded]);
  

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
