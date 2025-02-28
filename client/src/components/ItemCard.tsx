import { Link } from 'react-router-dom';
import './ItemCard.css';

interface ItemProps {
  itemid: number;
  itemname: string;
  imageurl: string | null;
}

const ItemCard = ({ itemid, itemname, imageurl }: ItemProps) => {
  return (
    <Link to={`/item/${itemid}`} className="item-card">
      <img src={imageurl ? `http://localhost:8080${imageurl}` : "/placeholder.png"} alt={itemname} />
      <p className="item-title">{itemname}</p>
    </Link>
  );
};

export default ItemCard;
