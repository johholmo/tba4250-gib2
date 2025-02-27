import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

interface ProductCardProps {
  title: string;
  price: number;
  condition: string;
}

export default function ProductCard({
  title,
  price,
  condition,
}: ProductCardProps) {
  return (
    <Card
      sx={{
        minWidth: 140,
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
        margin: "10px",
        marginBottom: "25px",
        boxShadow: "0 4px 8px 0 rgba(0,0,0,0.2)",
        borderRadius: "10px",
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography gutterBottom sx={{ fontSize: 20, fontFamily: "Helvetica" }}>
          {title}
        </Typography>
        <Typography
          sx={{ marginTop: "10px", fontSize: 14, fontFamily: "sans-serif" }}
        >
          Pris: {price} NOK
        </Typography>
        <Typography
          sx={{ marginTop: "10px", fontSize: 14, fontFamily: "sans-serif" }}
        >
          Tilstand: {condition}
        </Typography>
      </CardContent>
      <CardActions></CardActions>
    </Card>
  );
}
