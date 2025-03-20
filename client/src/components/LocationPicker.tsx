import { useState } from "react";
import Map from "react-map-gl";
import { Marker } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";

interface LocationPickerProps {
  onSelect: (lat: number, lng: number, address: string) => void;
}

const LocationPicker = ({ onSelect }: LocationPickerProps) => {
  const [selectedLocation, setSelectedLocation] = useState({
    latitude: 63.4305, // Trondheim (startposisjon)
    longitude: 10.3951,
  });

  const [viewState, setViewState] = useState({
    latitude: selectedLocation.latitude,
    longitude: selectedLocation.longitude,
    zoom: 12,
  });

  const handleMapClick = async (event: any) => {
    const { lng, lat } = event.lngLat;

    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
      );

      if (!response.ok) {
        throw new Error(`Feil ved henting av adresse: ${response.statusText}`);
      }

      const data = await response.json();
      const address = data.features?.[0]?.place_name || "Ukjent adresse";

      setSelectedLocation({ latitude: lat, longitude: lng });

      onSelect(lat, lng, address);
    } catch (error) {
      console.error("Feil ved reverse geocoding:", error);
    }
  };

  return (
    <Map
      {...viewState}
      mapStyle="mapbox://styles/mapbox/streets-v11"
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
      style={{ width: "100%", height: "300px" }}
      onMove={evt => setViewState(evt.viewState)}
      onClick={handleMapClick}
    >
      <Marker longitude={selectedLocation.longitude} latitude={selectedLocation.latitude} />
    </Map>
  );
};

export default LocationPicker;
