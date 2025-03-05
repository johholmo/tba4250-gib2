import { useNavigate } from "react-router-dom";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import CardActionArea from "@mui/material/CardActionArea";
import Box from "@mui/material/Box";

interface ProductCardProps {
  itemid: number;
  title: string;
  price: number;
  condition: string;
  category?: string;
  imageurl?: string | null;
  boundingStartDate?: string;
  boundingEndDate?: string;
  rentStartDate?: string; 
  rentEndDate?: string;
}

export default function ProductCard({
  itemid,
  title,
  price,
  condition,
  category,
  imageurl,

  boundingStartDate,
  boundingEndDate,

  rentStartDate,
  rentEndDate,
}: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      sx={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        maxWidth: 400,
        margin: "10px",
        boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
        borderRadius: "10px",
        cursor: "pointer",
        overflow: "hidden",
      }}
      onClick={() => navigate(`/item/${itemid}`)}
    >
      <CardActionArea sx={{ display: "flex", width: "100%" }}>
        {imageurl && (
          <Box sx={{ width: 120, height: 120, flexShrink: 0 }}>
            <img
              src={`http://localhost:8080${imageurl}`}
              alt={title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderTopLeftRadius: "10px",
                borderBottomLeftRadius: "10px",
              }}
              onError={(e) => (e.currentTarget.src = "/placeholder.png")}
            />
          </Box>
        )}

        <CardContent
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: imageurl ? "flex-start" : "center",
            flexGrow: 1,
            padding: "10px 15px",
            textAlign: imageurl ? "left" : "center",
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: "bold" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#555" }}>
            Pris: {price} NOK
          </Typography>

          {boundingStartDate && boundingEndDate && (
            <Typography sx={{ fontSize: 14, color: "#333" }}>
              Utleieperiode: {boundingStartDate} – {boundingEndDate}
            </Typography>
          )}
          <Typography sx={{ fontSize: 14, color: "#777", fontStyle: "italic" }}>
            Tilstand: {condition}
          </Typography>

          {category && (
            <Typography sx={{ fontSize: 14, color: "#888", fontStyle: "italic" }}>
              Kategori: {category}
            </Typography>
          )}

          {rentStartDate && rentEndDate && (
            <Typography sx={{ fontSize: 14, color: "green", marginTop: "5px" }}>
              Din leieperiode: {rentStartDate} – {rentEndDate}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
