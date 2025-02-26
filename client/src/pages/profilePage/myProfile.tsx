import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../AuthContext';
import { useNavigate } from 'react-router-dom';
import './myProfile.css';

interface Item {
  itemid: number;
  itemname: string;
  itemdesc: string;
  imageurl: string | null;
}

const MyProfile = () => {
  const { user } = useContext(AuthContext)!;
  const [publishedItems, setPublishedItems] = useState<Item[]>([]);
  const [rentedItems, setRentedItems] = useState<Item[]>([]);
  const navigate = useNavigate();


  useEffect(() => {
    if (!user) return;

    // Get items with logged in user's ID
    const fetchUserItems = async () => {
      try {
        const publishedResponse = await fetch(`http://localhost:8080/api/items/published/${user.userID}`);
        const publishedData = await publishedResponse.json();
        setPublishedItems(publishedData);

        const rentedResponse = await fetch(`http://localhost:8080/api/items/rented/${user.userID}`);
        const rentedData = await rentedResponse.json();
        setRentedItems(rentedData);
      } catch (error) {
        console.error('Error fetching user items:', error);
      }
    };

    fetchUserItems();
  }, [user]);

  return (
    <div className="profile-container">
      <h1>Min Profil</h1>
      <h2>Velkommen, {user?.username}!</h2>

      {/* Published Items Section */}
      <section>
        <h3>Publiserte annonser</h3>
        {publishedItems.length > 0 ? (
          <ul>
            {publishedItems.map((item) => (
              <li key={item.itemid}>
                <strong>{item.itemname}</strong>
                <p>{item.itemdesc}</p>
                {item.imageurl && <img src={item.imageurl} alt={item.itemname} />}
              </li>
            ))}
          </ul>
        ) : (
          <p>Du har ikke publisert noen annonser ennå.</p>
        )}
      </section>

      {/* Rented Items Section */}
      <section>
        <h3>Leide produkter</h3>
        {rentedItems.length > 0 ? (
          <ul>
            {rentedItems.map((item) => (
              <li key={item.itemid}>
                <strong>{item.itemname}</strong>
                <p>{item.itemdesc}</p>
                {item.imageurl && <img src={item.imageurl} alt={item.itemname} />}
              </li>
            ))}
          </ul>
        ) : (
          <p>Du har ikke leid noen produkter ennå.</p>
        )}
      </section>
    </div>
  );
};

export default MyProfile;
