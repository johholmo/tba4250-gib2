import "./home.css";
import Map from "../../components/Map"; // Adjust the import path as necessary
import Slidercard from "../../components/Slidercard";
import { useState } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import TextField from "@mui/material/TextField";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/nb";
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import Productcard from "../../components/Productcard";

const Home = () => {
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs("2025-03-21"));
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs("2025-03-23"));
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const handleCategoryChange = (
    _event: React.MouseEvent<HTMLElement>,
    newCategory: string | null
  ) => {
    if (newCategory !== null) {
      setSelectedCategory(newCategory);
    }
  };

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
          <Map />
        </div>
        <div className="product-results">
          <h2>Produkter</h2>
          <Productcard
            title={"Fischer Ski"}
            price={100}
            condition={"Litt brukt"}
          />
          <Productcard title={"Sykkel"} price={50} condition={"Som ny"} />
        </div>
      </div>
    </div>
  );
};

export default Home;
