import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../AuthContext";
import Map from "../../components/Map";
import LocationPicker from "../../components/LocationPicker";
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
  rentedby?: number | null;
}

interface Category {
  categoryid: number;
  categoryname: string;
}

interface Condition {
  conditionid: number;
  conditionname: string;
}

const ItemDetail = () => {
  const { user } = useContext(AuthContext)!;
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<Item | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);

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
      } catch (error) {
        console.error("Error fetching item:", error);
      }
    };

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

    fetchItemDetails();
    fetchCategoriesAndConditions();
  }, [id]);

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
    } catch (error) {
      console.error("Error fetching item:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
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

  const handleRent = async () => {
    if (!user) return;
    try {
      const response = await fetch(`http://localhost:8080/api/items/${id}/rent`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rentedBy: user.userID }),
      });
      if (response.ok) {
        await fetchItemDetails();
        setMessage(`Objektet er nå leid av deg.`);
      } else {
        throw new Error("Failed to rent item");
      }
    } catch (error) {
      console.error("Error renting item:", error);
    }
  };

  const handleCancelRent = async () => {
    if (!user) return;
    try {
      const response = await fetch(`http://localhost:8080/api/items/${id}/rent`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rentedBy: null }),
      });

      if (response.ok) {
        await fetchItemDetails();
          setMessage(`Du har avbestilt leien.`);
      } else {
        throw new Error("Failed to cancel renting");
      }
    } catch (error) {
      console.error("Error canceling rent:", error);
    }
  };

  if (!item) {
    return <div>Henter objektdata...</div>;
  }

  const isOwner = user?.userID === item.publishedby;
  const isRented = item.rentedby != null && item.rentedby !== 0;
  const isLoggedIn = user != null;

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

              <button className="save-button" onClick={handleUpdate}>OK</button>
              <button className="cancel-button" onClick={() => setIsEditing(false)}>Avbryt</button>
              <button className="delete-button" onClick={handleDelete}>Slett</button>
            </>
          ) : (
            <>
              <h1 className="item-title">{item.itemname}</h1>
              <p className="item-price">kr {item.price}</p>
              <p className="availability">
                Tilgjengelig: {item.available_from} - {item.available_to}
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
                <button className="edit-button" onClick={() => setIsEditing(true)}>
                  Rediger
                </button>
              ) : isLoggedIn ? (
                <>
                  {isRented ? (
                    item.rentedby === user?.userID ? (
                      <button className="rent-button" onClick={handleCancelRent}>
                        Avbestill
                      </button>
                    ) : (
                      <p>Allerede utleid</p>
                    )
                  ) : (
                    <button className="rent-button" onClick={handleRent}>
                      Lei meg!
                    </button>
                  )}
                </>
              ) : (
                <p className="not-logged-in">
                  Du må være logget inn for å kunne leie et objekt
                </p>
              )}
            </>
          )}
          {message && (
            <p className="message" style={{ marginTop: "10px", color: "green" }}>
              {message}
            </p>
          )}
        </div>
      </div>

      {!isEditing && item.latitude && item.longitude && (
        <div className="map-container">
          <h3 className="map-title">Objektets plassering</h3>
          <Map
            latitude={item.latitude}
            longitude={item.longitude}
            markers={[{ latitude: item.latitude, longitude: item.longitude, title: item.itemname }]}
          />
        </div>
      )}
    </div>
  );
};

export default ItemDetail;
