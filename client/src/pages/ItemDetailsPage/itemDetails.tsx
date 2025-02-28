import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../AuthContext';
import './ItemDetails.css';

interface Item {
  itemid: number;
  itemname: string;
  itemdesc: string;
  imageurl: string | null;
  price: number;
  publishedby: number;
  conditionname: string;
  categoryname: string;
  available_from: string;
  available_to: string | null;
  username: string;
}

const ItemDetail = () => {
  const { user } = useContext(AuthContext)!;
  const { id } = useParams<{ id: string }>(); 
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ itemname: '', itemdesc: '', price: 0 });

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/items/${id}`);
        const data = await response.json();

        // Format dates to remove time (YYYY-MM-DD)
        data.available_from = data.available_from.split("T")[0]; 
        data.available_to = data.available_to ? data.available_to.split("T")[0] : "Ubestemt"; 

        setItem(data);
        setFormData({ itemname: data.itemname, itemdesc: data.itemdesc, price: data.price });
      } catch (error) {
        console.error('Error fetching item:', error);
      }
    };
    fetchItemDetails();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveChanges = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setItem({ ...item!, ...formData });
        setIsEditing(false);
      } else {
        throw new Error('Failed to update item');
      }
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  return (
    <div className="item-detail-container">
      <div className="item-detail-content">
        {/* Left - Image */}
        <div className="item-image-container">
          <img 
            src={item?.imageurl ? `http://localhost:8080${item.imageurl}` : "/placeholder.png"} 
            alt={item?.itemname} 
            className="item-image" 
            onError={(e) => e.currentTarget.src = "/placeholder.png"} 
          />
        </div>

        {/* Right - Details */}
        <div className="item-info">
          <h1>{item?.itemname}</h1>
          <p className="item-price"><strong>kr {item?.price}</strong></p>
          <p className="availability">Tilgjengelig: {item?.available_from} - {item?.available_to}</p>

          {/* Owner Section */}
          <div className="owner-section">
            <p><strong>Utleier:</strong></p>
            <p className="owner-name">{item?.username || "Ukjent"}</p>
          </div>

          {/* Description Section */}
          <div className="description-box">
            <p><strong>Beskrivelse</strong></p>
            <p>{isEditing ? <textarea name="itemdesc" value={formData.itemdesc} onChange={handleInputChange} /> : item?.itemdesc}</p>
          </div>

          {/* Category and Condition */}
          <p className="category"><strong>Kategori:</strong> {item?.categoryname}</p>
          <p className="condition"><strong>Tilstand:</strong> {item?.conditionname}</p>

          {/* Buttons */}
          {user?.userID === item?.publishedby ? (
            <div className="edit-buttons">
              {isEditing ? (
                <>
                  <button onClick={handleSaveChanges}>Lagre</button>
                  <button onClick={() => setIsEditing(false)}>Avbryt</button>
                </>
              ) : (
                <button onClick={() => setIsEditing(true)}>Rediger</button>
              )}
            </div>
          ) : (
            <button className="rent-button">Lei meg!</button>
          )}
          
          <button className="back-button" onClick={() => navigate('/profile')}>Tilbake til profil</button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
