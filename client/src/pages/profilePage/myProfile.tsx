import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../AuthContext';
import ProductCard from '../../components/Productcard';
import './myProfile.css';

interface Item {
  itemid: number;
  itemname: string;
  imageurl: string | null;
  price: number;
  conditionname: string;
  categoryname: string;
}

const MyProfile = () => {
  const { user } = useContext(AuthContext)!;
  const [publishedItems, setPublishedItems] = useState<Item[]>([]);
  const [rentedItems, setRentedItems] = useState<Item[]>([]);

  useEffect(() => {
    if (!user) return;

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

      <div className="items-container">
        {/* Publiserte annonser */}
        <section className="items-section">
          <h3>Publiserte annonser</h3>
          {publishedItems.length > 0 ? (
            <div className="items-grid">
              {publishedItems.map((item) => (
                <ProductCard 
                  key={item.itemid}
                  itemid={item.itemid} 
                  title={item.itemname} 
                  price={item.price} 
                  condition={item.conditionname || "Ukjent"} 
                  category={item.categoryname || "Ukjent"} 
                  imageurl={item.imageurl || ""}
                />
              ))}
            </div>
          ) : (
            <p>Du har ikke publisert noen annonser ennå.</p>
          )}
        </section>

        {/* Leide produkter */}
        <section className="items-section">
          <h3>Leide produkter</h3>
          {rentedItems.length > 0 ? (
            <div className="items-grid">
              {rentedItems.map((item) => (
                <ProductCard 
                  key={item.itemid}
                  itemid={item.itemid} 
                  title={item.itemname} 
                  price={item.price} 
                  condition={item.conditionname || "Ukjent"}  
                  category={item.categoryname || "Ukjent"} 
                  imageurl={item.imageurl || ""}
                />
              ))}
            </div>
          ) : (
            <p>Du har ikke leid noen produkter ennå.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default MyProfile;
