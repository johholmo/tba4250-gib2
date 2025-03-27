import "./home.css";
import Map from "../../components/Map"; 
import Slidercard from "../../components/Slidercard";
import { useEffect, useState } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import TextField from "@mui/material/TextField";
import { Dayjs } from "dayjs";
import "dayjs/locale/nb";
import ProductCard from "../../components/Productcard";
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
  available_from: string;
  available_to: string;
}

interface Category {
  categoryid: number;
  categoryname: string;
}

const Home = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch("http://tba4250s05.it.ntnu.no:8080/api/items");
        if (!response.ok) throw new Error("Kunne ikke hente objekter");
        const data = await response.json();
        setItems(data);
      } catch (error) {
        console.error("Feil ved henting av objekter:", error);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await fetch("http://tba4250s05.it.ntnu.no:8080/api/categories");
        if (!response.ok) throw new Error("Kunne ikke hente kategorier");
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Feil ved henting av kategorier:", error);
      }
    };

    fetchItems();
    fetchCategories();
  }, []);

  const handleSearch = async () => {
    // If no dates, pass empty
    const start = startDate ? startDate.format("YYYY-MM-DD") : "";
    const end = endDate ? endDate.format("YYYY-MM-DD") : "";
    const selectedCategoryObj = categories.find(c => c.categoryname === selectedCategory);
    const categoryID = selectedCategoryObj ? selectedCategoryObj.categoryid : null;

    const queryParams = new URLSearchParams({
      ...(categoryID && { category: categoryID.toString() }),
      ...(start && { startDate: start }),
      ...(end && { endDate: end }),
    });
    try {
      const response = await fetch(`http://tba4250s05.it.ntnu.no:8080/api/items/search?${queryParams}`);
      if (!response.ok) throw new Error("Kunne ikke hente søkte objekter");
      const data = await response.json();
      setItems(data); 
    } catch (error) {
      console.error("Feil ved søk:", error);
    }
  };

  const handleClear = async () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedCategory(null);
  
    try {
      const response = await fetch("http://tba4250s05.it.ntnu.no:8080/api/items");
      if (!response.ok) throw new Error("Kunne ikke hente objekter");
      const data = await response.json();
      setItems(data);
    } catch (error) {
      console.error("Feil ved henting av objekter:", error);
    }
  };
  

  const mapMarkers = items
    .filter(item => item.latitude != null && item.longitude != null)
    .map(item => ({
      latitude: item.latitude!,
      longitude: item.longitude!,
      title: item.itemname,
      price: item.price,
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
              onChange={(_, newCategory) => setSelectedCategory(newCategory)}
            >
              {categories.length > 0 ? (
                categories.map(cat => (
                  <ToggleButton
                    className="category-button"
                    key={cat.categoryid}
                    value={cat.categoryname}
                    selected={selectedCategory === cat.categoryname}
                    sx={{
                      "&.Mui-selected": {
                        backgroundColor: "#82ac85",
                        color: "#333",
                      },
                    }}
                  >
                    {cat.categoryname}
                  </ToggleButton>
                ))
              ) : (
                <p>Laster kategorier...</p>
              )}
            </ToggleButtonGroup>
          </Box>

          <button className="button" onClick={handleSearch}>
            Søk etter utleieobjekter
          </button>
          <button className="button" onClick={handleClear}>
            Nullstill
          </button>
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
                boundingStartDate={
                  item.available_from
                    ? item.available_from.split("T")[0]
                    : undefined
                }
                boundingEndDate={
                  item.available_from
                    ? item.available_to.split("T")[0]
                    : undefined
                }
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
