import { useState } from "react";

interface RouteFinderProps {
  onRouteFound: (start: [number, number]) => void;
}

const RouteFinder = ({ onRouteFound }: RouteFinderProps) => {
  const [inputLocation, setInputLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGeocode = async () => {
    if (!inputLocation.trim()) {
      setError("Skriv inn en gyldig adresse.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:8080/api/geocode?address=${encodeURIComponent(inputLocation)}`
      );
      const data = await response.json();

      if (!response.ok || !data.latitude || !data.longitude) {
        setError("Fant ikke adressen. Prøv en annen.");
        return;
      }

      onRouteFound([data.longitude, data.latitude]); 
    } catch (err) {
      console.error("Error fetching geocode:", err);
      setError("Kunne ikke hente lokasjon.");
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation støttes ikke av nettleseren din.");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onRouteFound([position.coords.longitude, position.coords.latitude]);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching geolocation:", error);
        setError("Kunne ikke hente din nåværende lokasjon.");
        setLoading(false);
      }
    );
  };

  return (
    <div style={{ marginBottom: "1rem" }}>
      <input
        type="text"
        placeholder="Skriv inn adresse..."
        value={inputLocation}
        onChange={(e) => setInputLocation(e.target.value)}
        style={{ padding: "8px", width: "70%", marginRight: "10px" }}
      />
      <button onClick={handleGeocode} disabled={loading}>
        {loading ? "Laster..." : "Søk"}
      </button>
      <button onClick={handleUseCurrentLocation} disabled={loading} style={{ marginLeft: "10px" }}>
        {loading ? "Laster..." : "Bruk min lokasjon"}
      </button>

      {error && <p style={{ color: "red", marginTop: "8px" }}>{error}</p>}
    </div>
  );
};

export default RouteFinder;
