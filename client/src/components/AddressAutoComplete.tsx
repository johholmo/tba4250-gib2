import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface AddressAutocompleteProps {
  onSelect: (latitude: number, longitude: number, address: string) => void;
}

const AddressAutocomplete = ({ onSelect }: AddressAutocompleteProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!inputRef.current) return;

    const geocoder = new MapboxGeocoder({
      accessToken: mapboxgl.accessToken || "",
      countries: "NO", // Restrict to Norway
      types: "address", // Only suggest addresses
      proximity: { longitude: 10.3951, latitude: 63.4305 }, // Center around Trøndelag
      language: "no",
    });

    geocoder.addTo(inputRef.current);

    geocoder.on("result", (event: { result: { center: any; place_name: any; }; }) => {
      const { center, place_name } = event.result;
      onSelect(center[1], center[0], place_name); // Latitude, Longitude, Address
    });

    return () => {
      if (geocoder) geocoder.onRemove();
    };
  }, []);

  return <div ref={inputRef} style={{ width: "100%" }} />;
};

export default AddressAutocomplete;
