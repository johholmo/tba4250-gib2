import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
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
  const [rentStart, setRentStart] = useState<Dayjs | null>(null);
  const [rentEnd, setRentEnd] = useState<Dayjs | null>(null);
  const [rentalID, setRentalID] = useState<number | null>(null);

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/items/${id}`);
        if (!response.ok) throw new Error("Could not fetch item details");
        const data = await response.json();

        data.available_from = data.available_from.split("T")[0];
        data.available_to = data.available_to ? data.available_to.split("T")[0] : "Ubestemt";

        setItem(data);
      } catch (error) {
        console.error("Error fetching item:", error);
      }
    };

    const fetchUserRental = async () => {
      if (!user) return;

      try {
        const response = await fetch(`http://localhost:8080/api/rentals?userID=${user.userID}&itemID=${id}`);
        if (!response.ok) throw new Error("Could not fetch rental details");

        const rentalData = await response.json();
        if (rentalData.length > 0) {
          setRentalID(rentalData[0].rentalid);
          setRentStart(dayjs(rentalData[0].startdate));
          setRentEnd(dayjs(rentalData[0].enddate));
        }
      } catch (error) {
        console.error("Error fetching rental:", error);
      }
    };

    fetchItemDetails();
    fetchUserRental();
  }, [id, user]);

  const handleSubRangeRent = async () => {
    if (!user || !rentStart || !rentEnd) return;

    try {
      const startDate = rentStart.format("YYYY-MM-DD");
      const endDate = rentEnd.format("YYYY-MM-DD");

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
        setMessage(errData.error || "Kunne ikke leie for valgt periode.");
        return;
      }

      const data = await response.json();
      if (data.rental?.rentalid) {
        setRentalID(data.rental.rentalid);
      }

      setMessage(`Du har leid objektet i perioden ${startDate} til ${endDate}!`);
    } catch (error) {
      console.error("Error renting item:", error);
      setMessage("Feil ved leie av objektet.");
    }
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
      setMessage("Du har avbestilt leien.");
    } catch (error) {
      console.error("Error canceling rent:", error);
    }
  };

  if (!item) {
    return <div>Henter objektdata...</div>;
  }

  const isOwner = user?.userID === item.publishedby;
  const hasActiveRental = rentalID !== null;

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
          <h1 className="item-title">{item.itemname}</h1>
          <p className="item-price">kr {item.price}</p>
          <p className="availability">
            Tilgjengelig: {item.available_from} - {item.available_to}
          </p>

          <div className="description-box">
            <p><strong>Beskrivelse</strong></p>
            <p>{item.itemdesc}</p>
          </div>

          {isOwner ? (
            <button className="edit-button" onClick={() => setIsEditing(true)}>
              Rediger
            </button>
          ) : user ? (
            <>
              {hasActiveRental ? (
                <div>
                <p className="rental-period">
                Du har allerede leid objektet fra {rentStart?.format("YYYY-MM-DD")} til {rentEnd?.format("YYYY-MM-DD")}
                </p>
                <button className="rent-button" onClick={handleCancelRent}>
                  Avbestill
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
                    className="rent-button"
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

          {message && (
            <p className="message" style={{ marginTop: "10px", color: "green" }}>
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
