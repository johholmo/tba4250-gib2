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
  available_from: string;
  available_to: string;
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
  
        const rentalsResponse = await fetch(`http://localhost:8080/api/rentals?userID=${user.userID}`);
        const rentalsData = await rentalsResponse.json();
  
        setRentedItems(rentalsData);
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
              {rentedItems.map((rental: any) => (
                <ProductCard
                  key={rental.itemid}
                  itemid={rental.itemid}
                  title={rental.itemname}
                  price={rental.price}
                  condition={rental.conditionname || "Ukjent"}
                  category={rental.categoryname || "Ukjent"}
                  imageurl={rental.imageurl || ""}
                  rentStartDate={
                    rental.startdate
                      ? rental.startdate.split("T")[0]
                      : undefined
                  }
                  rentEndDate={
                    rental.enddate
                      ? rental.enddate.split("T")[0]
                      : undefined
                  }
                  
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
