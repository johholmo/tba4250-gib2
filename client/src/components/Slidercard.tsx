import { useState } from "react";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";
import { styled } from "@mui/material/styles";

function valuetext(value: number) {
  return `${value}`;
}

const minDistance = 2; // Minimum distance between the two thumbs

const iOSBoxShadow =
  "0 3px 1px rgba(0,0,0,0.1),0 4px 8px rgba(0,0,0,0.13),0 0 0 1px rgba(0,0,0,0.02)";

const DelioSlider = styled(Slider)(({ theme }) => ({
  color: "#796099",
  height: 5,
  padding: "15px 0",
  "& .MuiSlider-thumb": {
    height: 20,
    width: 20,
    backgroundColor: "#514066",
    boxShadow: "0 0 2px 0px rgba(0, 0, 0, 0.1)",
    "&:focus, &:hover, &.Mui-active": {
      boxShadow: "none",
      // Reset on touch devices, it doesn't add specificity
      "@media (hover: none)": {
        boxShadow: iOSBoxShadow,
      },
    },
    "&:before": {
      boxShadow:
        "0px 0px 1px 0px rgba(0,0,0,0.2), 0px 0px 0px 0px rgba(0,0,0,0.14), 0px 0px 1px 0px rgba(0,0,0,0.12)",
    },
  },
  "& .MuiSlider-valueLabel": {
    fontSize: 12,
    fontWeight: "normal",
    top: 45,
    backgroundColor: "unset",
    color: theme.palette.text.primary,
    "&::before": {
      display: "none",
    },
    "& *": {
      background: "transparent",
      color: "black",
      ...theme.applyStyles("dark", {
        color: "white",
      }),
    },
  },
  "& .MuiSlider-track": {
    border: "none",
    height: 5,
  },
  "& .MuiSlider-rail": {
    opacity: 0.5,
    boxShadow: "inset 0px 0px 4px -2px #000",
    backgroundColor: "lightgray",
  },
  ...theme.applyStyles("dark", {
    color: "hotpink",
  }),
}));

const conditionMarks = [
  { value: 0, label: "Som ny" },
  { value: 1, label: "Litt brukt" },
  { value: 2, label: "Godt brukt" },
];

export default function BasicCard() {
  const [distance, setDistance] = useState<number[]>([0, 100]);
  const [price, setPrice] = useState<number[]>([0, 1000]);
  const [condition, setCondition] = useState<number>(0);

  const handleDistanceChange = (
    _: Event,
    newValue: number | number[],
    activeThumb: number
  ) => {
    if (!Array.isArray(newValue)) {
      return;
    }

    if (activeThumb === 0) {
      setDistance([
        Math.min(newValue[0], distance[1] - minDistance),
        distance[1],
      ]);
    } else {
      setDistance([
        distance[0],
        Math.max(newValue[1], distance[0] + minDistance),
      ]);
    }
  };

  const handlePriceChange = (
    _: Event,
    newValue: number | number[],
    activeThumb: number
  ) => {
    if (!Array.isArray(newValue)) {
      return;
    }

    if (activeThumb === 0) {
      setPrice([Math.min(newValue[0], price[1] - minDistance), price[1]]);
    } else {
      setPrice([price[0], Math.max(newValue[1], price[0] + minDistance)]);
    }
  };

  const handleConditionChange = (_: Event, newValue: number | number[]) => {
    if (Array.isArray(newValue)) {
      return;
    }
    setCondition(newValue);
  };

  return (
    <Card
      sx={{
        minWidth: 275,
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
        margin: "10px",
        boxShadow: "0 4px 8px 0 rgba(0,0,0,0.2)",
        borderRadius: "10px",
      }}
    >
      <CardContent
        sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}
      >
        <Typography gutterBottom sx={{ fontSize: 20, fontFamily: "Helvetica" }}>
          Prioriteringer
        </Typography>
        <Typography sx={{ fontSize: 14, fontFamily: "sans-serif" }}>
          Distanse fra meg
        </Typography>
        <DelioSlider
          getAriaLabel={() => "Minimum distance"}
          value={distance}
          onChange={handleDistanceChange}
          valueLabelDisplay="on"
          getAriaValueText={valuetext}
          disableSwap
          sx={{ width: 200 }}
        />
        <Typography
          sx={{ marginTop: "20px", fontSize: 14, fontFamily: "sans-serif" }}
        >
          Pris
        </Typography>
        <DelioSlider
          getAriaLabel={() => "Price"}
          value={price}
          onChange={handlePriceChange}
          valueLabelDisplay="on"
          getAriaValueText={valuetext}
          disableSwap
          sx={{ width: 200 }}
        />
        <Typography
          sx={{ marginTop: "20px", fontSize: 14, fontFamily: "sans-serif" }}
        >
          Tilstand
        </Typography>
        <DelioSlider
          getAriaLabel={() => "Condition"}
          value={condition}
          onChange={handleConditionChange}
          valueLabelDisplay="off"
          getAriaValueText={(value) => conditionMarks[value].label}
          step={null}
          marks={conditionMarks}
          min={0}
          max={2}
          sx={{ width: 200 }}
        />
      </CardContent>
      <CardActions></CardActions>
    </Card>
  );
}
