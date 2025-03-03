import "./home.css";
import Map from "../../components/Map"; 
import Slidercard from "../../components/Slidercard";
import { useEffect, useState } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import TextField from "@mui/material/TextField";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/nb";
import ProductCard from '../../components/Productcard';
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

interface Item {
  itemid: number;
  itemname: string;
  price: number;
  conditionname: string;
  categoryname: string; 
  imageurl: string | null;
  latitude: number | null;
  longitude: number | null;
}

const Home = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs("2025-03-21"));
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs("2025-03-23"));
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/items");
        if (!response.ok) {
          throw new Error("Kunne ikke hente objekter");
        }
        const data = await response.json();
        setItems(data);
      } catch (error) {
        console.error("Feil ved henting av objekter:", error);
      }
    };

    fetchItems();
  }, []);

  const handleCategoryChange = (
    _event: React.MouseEvent<HTMLElement>,
    newCategory: string | null
  ) => {
    if (newCategory !== null) {
      setSelectedCategory(newCategory);
    }
  };

  const mapMarkers = items
    .filter(item => item.latitude !== null && item.longitude !== null)
    .map(item => ({
      latitude: item.latitude!,
      longitude: item.longitude!,
      title: item.itemname,
    }));

  return (
    <div className="home-container">
      <div className="object-search">
        <div className="object-info">
          <h1>Utleieobjekter</h1>

          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="nb">
            <div className="date-pickers">
              <DatePicker
                label="Velg startdato"
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                slots={{ textField: TextField }}
                slotProps={{ textField: { className: "date-picker" } }}
              />
              <DatePicker
                className="date-picker"
                label="Velg sluttdato"
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                slots={{ textField: TextField }}
                slotProps={{ textField: { className: "date-picker" } }}
              />
            </div>
          </LocalizationProvider>

          <Box className="renting-objects" mt={3}>
            <Typography variant="h6">Velg en kategori</Typography>
            <ToggleButtonGroup
              className="category-buttons"
              value={selectedCategory}
              exclusive
              onChange={handleCategoryChange}
            >
              {["Sport", "Rengjøring", "Klær", "Verktøy", "Bøker"].map(
                (category) => (
                  <ToggleButton
                    className="category-button"
                    key={category}
                    value={category}
                    selected={selectedCategory === category}
                    sx={{
                      "&.Mui-selected": {
                        backgroundColor: "#82ac85",
                        color: "#333",
                      },
                    }}
                  >
                    {category}
                  </ToggleButton>
                )
              )}
            </ToggleButtonGroup>
          </Box>
          <button className="search-button">Søk etter utleieobjekter</button>
        </div>
        <div className="object-sliders">
          <Slidercard />
        </div>
      </div>
      <div className="content">
        <div className="map-container">
          <Map 
            latitude={63.4305} 
            longitude={10.3951} 
            markers={mapMarkers} 
          />
        </div>
        <div className="product-results">
          <h2>Produkter</h2>
          {items.length === 0 ? (
            <p>Ingen utleieobjekter funnet.</p>
          ) : (
            items.map((item) => (
              <ProductCard 
                key={item.itemid}
                itemid={item.itemid} 
                title={item.itemname} 
                price={item.price} 
                condition={item.conditionname}  
                category={item.categoryname}  
                imageurl={item.imageurl || ""}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
