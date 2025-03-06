import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../AuthContext'; // Import authentication context
import { Upload, X } from 'lucide-react';
import LocationPicker from "../../components/LocationPicker";
import './NewObject.css';

interface Category {
  categoryid: number;
  categoryname: string;
}

interface Condition {
  conditionid: number;
  conditionname: string;
}

interface FormData {
  title: string;
  category: string;
  condition: string;
  price: number;
  description: string;
  image: File | null;
  available_from: string;
  available_to: string;
  latitude: number;
  longitude: number;
  address: string;
}


const NewObject = () => {
  const { user } = useContext(AuthContext)!; // Get logged-in user
  const [categories, setCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    category: '',
    condition: '',
    price: 0,
    description: '',
    image: null,
    available_from: new Date().toISOString().split('T')[0],
    available_to: '',
    latitude: 0,
    longitude: 0,
    address: '',
  });
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data: Category[] = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
  
    const fetchConditions = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/conditions');
        if (!response.ok) {
          throw new Error('Failed to fetch conditions');
        }
        const data: Condition[] = await response.json();
        setConditions(data);
      } catch (error) {
        console.error('Error fetching conditions:', error);
      }
    };
  
    fetchCategories();
    fetchConditions();
  }, []);
  

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      image: null
    }));
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
  
    if (!user) {
      setErrorMessage("Du må være logget inn for å publisere en annonse!");
      return;
    }
  
    const category = categories.find(cat => cat.categoryname === formData.category);
    const categoryID = category ? category.categoryid : null;
    const condition = conditions.find(cond => cond.conditionname === formData.condition);
    const conditionID = condition ? condition.conditionid : null;
  
    if (!categoryID) {
      setErrorMessage("Velg en gyldig kategori!");
      return;
    }
  
    const formDataToSend = new FormData();
    formDataToSend.append('itemName', formData.title);
    formDataToSend.append('itemDesc', formData.description);
    formDataToSend.append('price', String(formData.price));
    formDataToSend.append('categoryID', String(categoryID));
    formDataToSend.append('conditionID', String(conditionID));
    formDataToSend.append('publishedBy', String(user.userID));
    formDataToSend.append('available_from', formData.available_from);
    formDataToSend.append('available_to', formData.available_to || '');
    
    // Lokasjon
    formDataToSend.append('latitude', String(formData.latitude));
    formDataToSend.append('longitude', String(formData.longitude));
    formDataToSend.append('address', formData.address);
  
    if (formData.image) {
      formDataToSend.append('image', formData.image);
    }
  
    try {
      const response = await fetch('http://localhost:8080/api/items', {
        method: 'POST',
        body: formDataToSend,
      });
  
      if (response.ok) {
        navigate('/confirmation');
      } else {
        setErrorMessage("Kunne ikke lagre objektet. Prøv igjen.");
      }
    } catch (error) {
      console.error('Feil ved lagring:', error);
      setErrorMessage("Kunne ikke publisere annonsen. Prøv igjen senere.");
    }
  };
  

  return (
    <div className="new-object-container">
      <h1 className="new-object-title">Legg til et objekt for utleie</h1>

      <form onSubmit={handleSubmit} className="new-object-form">
      <div className="left-side">
          <div className="image-upload-area">
            {imagePreview ? (
              <div className="image-preview-container">
                <img src={imagePreview || "/placeholder.svg"} alt="Preview" className="image-preview" />
                <button type="button" onClick={removeImage} className="remove-image-button">
                  <X className="remove-icon" />
                </button>
              </div>
            ) : (
              <label className="upload-label">
                <Upload className="upload-icon" />
                <span className="upload-text">Last opp bilde</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden-input" name="image" />
              </label>
            )}
          </div>
          
          <div className="map.position">
            <label className="form-label">Velg utleielokasjon</label>
            <LocationPicker
              onSelect={(lat, lng, address) => {
                setFormData(prev => ({
                  ...prev,
                  latitude: lat,
                  longitude: lng,
                  address: address
                }));
              }}
            />
          </div>
        </div>

        <div className="form-fields">
          <div className="form-group">
            <label htmlFor="title" className="form-label">Tittel</label>
            <input type="text" id="title" name="title" value={formData.title} onChange={handleInputChange} className="form-input" required />
          </div>

          <div className="form-group">
            <label htmlFor="category" className="form-label">Kategori</label>
            <select id="category" name="category" value={formData.category} onChange={handleInputChange} className="form-select" required>
              <option value="">Velg en kategori</option>
              {categories.map((category) => (
                <option key={category.categoryid} value={category.categoryname}>
                  {category.categoryname}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="condition" className="form-label">Tilstand</label>
            <select id="condition" name="condition" value={formData.condition} onChange={handleInputChange} className="form-select" required>
              <option value="">Velg tilstand</option>
              {conditions.map((condition) => (
                <option key={condition.conditionid} value={condition.conditionname}>
                  {condition.conditionname}
                </option>
              ))}
            </select>
          </div>


          <div className="form-group">
            <label htmlFor="price" className="form-label">Pris per dag</label>
            <input type="number" id="price" name="price" value={formData.price} onChange={handleInputChange} className="form-input" min="0" step="0.01" required />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">Beskrivelse</label>
            <textarea id="description" name="description" value={formData.description} onChange={handleInputChange} className="form-textarea" required />
          </div>

          <div className="form-group">
            <label htmlFor="available_from" className="form-label">Tilgjengelig fra</label>
            <input 
              type="date" 
              id="available_from" 
              name="available_from" 
              value={formData.available_from} 
              onChange={handleInputChange} 
              className="form-input" 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="available_to" className="form-label">Tilgjengelig til</label>
            <input 
              type="date" 
              id="available_to" 
              name="available_to" 
              value={formData.available_to} 
              onChange={handleInputChange} 
              className="form-input" 
            />
          </div>

          {errorMessage && <p className="error-message">{errorMessage}</p>}

          <button type="submit" className="submit-button">Publiser</button>
        </div>
      </form>
    </div>
  );
};

export default NewObject;
