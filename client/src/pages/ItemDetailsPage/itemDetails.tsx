import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../AuthContext";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import Map from "../../components/Map";
import LocationPicker from "../../components/LocationPicker";
import RouteFinder from "../../components/RouteFinder";
import AddressAutocomplete from "../../components/AddressAutoComplete";

import "./ItemDetails.css";

interface Item {
  itemid: number;
  itemname: string;
  itemdesc: string;
  imageurl: string | null;
  price: number;
  publishedby: number;
  categoryid: number;
  conditionid: number;
  available_from: string;
  available_to: string | null;
  username: string;
  longitude: number;
  latitude: number;
}

interface Category {
  categoryid: number;
  categoryname: string;
}

interface Condition {
  conditionid: number;
  conditionname: string;
}

interface User {
  userid: number;
  username: string;
}

const ItemDetail = () => {
  const { user } = useContext(AuthContext)!; 
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<Item | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);


  const [rentStart, setRentStart] = useState<Dayjs | null>(null);
  const [rentEnd, setRentEnd] = useState<Dayjs | null>(null);
  const [rentalID, setRentalID] = useState<number | null>(null);


  const [rentalMessage, setRentalMessage] = useState<string | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);


  const [selectedAddress, setSelectedAddress] = useState({
    latitude: null,
    longitude: null,
    address: "",
  });


  const [formData, setFormData] = useState({
    itemname: "",
    itemdesc: "",
    price: 0,
    available_from: "",
    available_to: "",
    categoryid: 0,
    conditionid: 0,
    latitude: 0,
    longitude: 0,
  });

  useEffect(() => {
    fetchItemDetails();
    fetchCategoriesAndConditions();
    fetchRentalDetails();
  }, [id]);

  const fetchCategoriesAndConditions = async () => {
    try {
      const [catRes, condRes] = await Promise.all([
        fetch("http://localhost:8080/api/categories"),
        fetch("http://localhost:8080/api/conditions"),
      ]);

      const [catData, condData] = await Promise.all([
        catRes.json(),
        condRes.json(),
      ]);

      setCategories(catData);
      setConditions(condData);
    } catch (error) {
      console.error("Error fetching categories or conditions:", error);
    }
  };

  const fetchItemDetails = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/items/${id}`);
      if (!response.ok) throw new Error("Could not fetch item details");
      const data = await response.json();

      data.available_from = data.available_from.split("T")[0];
      data.available_to = data.available_to ? data.available_to.split("T")[0] : "Ubestemt";

      setItem(data);
      setFormData({
        itemname: data.itemname,
        itemdesc: data.itemdesc,
        price: data.price,
        available_from: data.available_from,
        available_to: data.available_to,
        categoryid: data.categoryid,
        conditionid: data.conditionid,
        latitude: data.latitude,
        longitude: data.longitude,
      });
      fetchOwnerName(data.publishedby);
    } catch (error) {
      console.error("Error fetching item:", error);
    }
  };


  const fetchOwnerName = async (ownerId: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/users/${ownerId}`);
      if (!response.ok) throw new Error("Could not fetch owner details");

      const ownerData: User = await response.json();
      setOwnerName(ownerData.username);
    } catch (error) {
      console.error("Error fetching owner name:", error);
      setOwnerName("Ukjent utleier");
    }
  };


  const fetchRentalDetails = async () => {
    if (!user) return;
  
    try {
      const response = await fetch(`http://localhost:8080/api/rentals/${id}/${user.userID}`);
      if (!response.ok) throw new Error("Kunne ikke hente leieinformasjon");
  
      const data = await response.json();
      if (data.rental) {
        setRentalID(data.rental.rentalid);
        setRentStart(dayjs(data.rental.startdate));
        setRentEnd(dayjs(data.rental.enddate));
      } else {
        setRentalID(null);
        setRentStart(null);
        setRentEnd(null);
      }
    } catch (error) {
      console.error("Feil ved henting av leie:", error);
    }
  };
  

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      console.log("📝 Sender oppdatering:", formData);

      const response = await fetch(`http://localhost:8080/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchItemDetails();
        setIsEditing(false);
      } else {
        throw new Error("Failed to update item");
      }
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/items/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        navigate("/confirmation", {
          state: { 
            message: "Annonsen din er blitt slettet",
            description: ""
          },
        });
      } else {
        throw new Error("Kunne ikke slette objektet");
      }
    } catch (error) {
      console.error("Feil ved sletting av objekt:", error);
    }
  };

  const [rentalDates, setRentalDates] = useState({ startDate: "", endDate: "" });

const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setRentalDates({ ...rentalDates, [e.target.name]: e.target.value });
};

const handleRent = async () => {
  if (!user) return;
  if (!rentalDates.startDate || !rentalDates.endDate) {
    setRentalMessage("Vennligst velg en gyldig leieperiode.");
    return;
  }

  try {
    const response = await fetch(`http://localhost:8080/api/items/${id}/rentals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        renterid: user.userID, 
        startDate: rentalDates.startDate, 
        endDate: rentalDates.endDate 
      }),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Noe gikk galt!");

    setRentalMessage("Leien er registrert!");
    await fetchItemDetails(); 
  } catch (error) {
    console.error("Error renting item:", error);}
};

const handleCancelRent = async () => {
  if (!user || rentalID == null) return;

  try {
    const response = await fetch(`http://localhost:8080/api/rentals/${rentalID}`, {
      method: "DELETE"
    });
    if (!response.ok) throw new Error("Failed to cancel");

    setRentalID(null);
    setRentStart(null);
    setRentEnd(null);
    setRentalMessage("Du har avbestilt leien.");
  } catch (error) {
    console.error("Error canceling rent:", error);
  }
};



const handleSubRangeRent = async () => {
  if (!user || !rentStart || !rentEnd || !item) return;

  const startDate = rentStart.format("YYYY-MM-DD");
  const endDate = rentEnd.format("YYYY-MM-DD");

  // Sjekk at datoene er innenfor tilgjengelighetsperioden
  if (startDate < item.available_from || (item.available_to && endDate > item.available_to)) {
    setRentalMessage("Valgte datoer er utenfor tilgjengelig periode.");
    return;
  }

  try {
    const response = await fetch(`http://localhost:8080/api/items/${id}/rentals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        renterid: user.userID,
        startDate,
        endDate,
      }),
    });

    if (!response.ok) {
      const errData = await response.json();
      setRentalMessage(errData.error || "Kunne ikke leie for valgt periode.");
      return;
    }

    const data = await response.json();
    if (data.rental?.rentalid) {
      setRentalID(data.rental.rentalid);
    }

    setRentalMessage(`Du har leid objektet i perioden ${startDate} til ${endDate}!`);
  } catch (error) {
    console.error("Error renting item:", error);
    setRentalMessage("Feil ved leie av objektet.");
  }
};



const handleAddressSelect = (latitude: number, longitude: number, address: string) => {
  setSelectedAddress({ latitude, longitude, address });
};
const [route, setRoute] = useState<any>(null);

const handleFindRoute = async () => {
  if (!selectedAddress.latitude || !selectedAddress.longitude) {
    setLocationMessage("Vennligst velg en gyldig adresse først.");
    return;
  }

  if (!item) {
    setLocationMessage("Objektdata er ikke lastet inn.");
    return;
  }

  try {
    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${selectedAddress.longitude},${selectedAddress.latitude};${item.longitude},${item.latitude}?geometries=geojson&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
    );

    if (!response.ok) {
      throw new Error("Kunne ikke finne rute.");
    }

    const data = await response.json();
    const routeGeoJSON = {
      type: "Feature",
      properties: {},
      geometry: data.routes[0]?.geometry || null,
    };

    setRoute(routeGeoJSON);

    setLocationMessage(`📍 Viser rute fra ${selectedAddress.address} til ${item.itemname}`);
  } catch (error) {
    setLocationMessage("Det skjedde en feil ved henting av rute.");
  }
};


const handleUseCurrentLocation = () => {
  if (!navigator.geolocation) {
    setLocationMessage("Nettleseren din støtter ikke geolokasjon.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      setSelectedAddress({
        latitude: lat,
        longitude: lon,
        address: "Min nåværende posisjon",
      });

      setLocationMessage("📍 Bruker din nåværende posisjon.");
    },
    (error) => {
      setLocationMessage("Kunne ikke hente din nåværende posisjon.");
    }
  );
};

  
  





  if (!item) {
    return <div>Henter objektdata...</div>;
  }


  const isOwner = user?.userID === item.publishedby;

  return (
    <div className="item-detail-page">
      <button className="back-button" onClick={() => navigate(-1)}>← Tilbake</button>

      <div className="content-container">
        <div className="image-container">
          {item.imageurl && (
            <img
              src={`http://localhost:8080${item.imageurl}`}
              alt={item.itemname}
              className="item-image"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
        </div>

        <div className="item-info">
          {isEditing ? (
            <>
              <input
                type="text"
                name="itemname"
                value={formData.itemname}
                onChange={handleInputChange}
                className="edit-input"
              />
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="edit-input"
              />
              <input
                type="date"
                name="available_from"
                value={formData.available_from}
                onChange={handleInputChange}
                className="edit-input"
              />
              <input
                type="date"
                name="available_to"
                value={formData.available_to}
                onChange={handleInputChange}
                className="edit-input"
              />
              <textarea
                name="itemdesc"
                value={formData.itemdesc}
                onChange={handleInputChange}
                className="edit-textarea"
              />

              <select
                name="categoryid"
                value={formData.categoryid}
                onChange={handleInputChange}
                className="edit-input"
              >
                {categories.map((cat) => (
                  <option key={cat.categoryid} value={cat.categoryid}>
                    {cat.categoryname}
                  </option>
                ))}
              </select>

              <select
                name="conditionid"
                value={formData.conditionid}
                onChange={handleInputChange}
                className="edit-input"
              >
                {conditions.map((cond) => (
                  <option key={cond.conditionid} value={cond.conditionid}>
                    {cond.conditionname}
                  </option>
                ))}
              </select>

              <LocationPicker
                onSelect={(lat, lng) =>
                  setFormData((prev) => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                  }))
                }
              />

              <button className="button" onClick={handleUpdate}>OK</button>
              <button className="button" onClick={() => setIsEditing(false)}>Avbryt</button>
              <button className="button" onClick={handleDelete}>Slett</button>
            </>
          ) : (
            <>
              <h1 className="item-title">{item.itemname}</h1>
              <p className="item-price">kr {item.price}</p>
              <p className="owner">
              <strong>Utleier:</strong>{" "}
                {ownerName || "Ukjent utleier"}
                </p>
              <p className="availability">
              <strong>Tilgjengelig:</strong>{" "} {item.available_from} - {item.available_to}
              </p>
              <p className="category">
                <strong>Kategori:</strong>{" "}
                {categories.find(c => c.categoryid === item.categoryid)?.categoryname || "Ukjent"}
              </p>
              <p className="condition">
                <strong>Tilstand:</strong>{" "}
                {conditions.find(c => c.conditionid === item.conditionid)?.conditionname || "Ukjent"}
              </p>

              <div className="description-box">
                <p><strong>Beskrivelse</strong></p>
                <p>{item.itemdesc}</p>
              </div>

              


              {isOwner ? (
                <button className="button" onClick={() => setIsEditing(true)}>
                  Rediger
                </button>
              ) : user ? (
                <>
                  {rentalID ? (
                    <div>
                      <p className="rental-period">
                        Du har allerede leid objektet fra {rentStart?.format("YYYY-MM-DD")} til {rentEnd?.format("YYYY-MM-DD")}
                      </p>
                      <button className="" onClick={handleCancelRent}>
                        Avbestill leie
                      </button>
                    </div>
                  ) : (
                <>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
                      <DatePicker
                        label="Startdato"
                        value={rentStart}
                        onChange={setRentStart}
                      />
                      <DatePicker
                        label="Sluttdato"
                        value={rentEnd}
                        onChange={setRentEnd}
                      />
                    </div>
                  </LocalizationProvider>

                  <button
                    className="button"
                    onClick={handleSubRangeRent}
                    style={{ marginTop: "1rem" }}
                  >
                    Lei i valgt periode
                  </button>
                </>
              )}
            </>
          ) : (
            <p className="not-logged-in">
              Du må være logget inn for å kunne leie et objekt
            </p>
          )}

          {rentalMessage && (
            <p className="rental-message">
              {rentalMessage}
            </p>
          )}

            </>
          )}
        </div>
      </div>


      <div className="content-container">
      <div className="map-section">
      <Map
        latitude={item.latitude}
        longitude={item.longitude}
        markers={[
          {
            latitude: item.latitude,
            longitude: item.longitude,
            title: item.itemname,
            price: item.price !== undefined && item.price !== null ? item.price : 0
          }
        ]}
        route={route}
        startMarker={
          selectedAddress.latitude && selectedAddress.longitude
            ? { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude, title: "Startadresse" }
            : undefined
        }
      />




      </div>

      <div className="form-section">
        <h3>Velg en adresse eller bruk din nåværende posisjon</h3>

        <div className="address-container">
          <AddressAutocomplete onSelect={handleAddressSelect} />
          <button className="button" onClick={handleUseCurrentLocation}>
            Bruk min posisjon 📍
          </button>
          <p>Valgt adresse: {selectedAddress.address || "Ingen valgt"}</p>
          <button className="button" onClick={handleFindRoute}>
            Finn korteste vei
          </button>
        </div>

        {locationMessage && <p className="location-message">{locationMessage}</p>}
      </div>
    </div>



    </div>
  );
};

export default ItemDetail;