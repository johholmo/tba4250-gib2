import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ Added for redirection
import { Upload, X } from 'lucide-react';
import './NewObject.css';

interface Category {
  categoryid: number;
  categoryname: string;
}

interface FormData {
  title: string;
  category: string;
  price: string;
  description: string;
  image: File | null;
}

const NewObject = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    category: '',
    price: '',
    description: '',
    image: null
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null); // ✅ State for errors
  const navigate = useNavigate(); // ✅ For redirection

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

    fetchCategories();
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
    setErrorMessage(null); // ✅ Clear previous errors

    const category = categories.find(cat => cat.categoryname === formData.category);
    const categoryID = category ? category.categoryid : null;

    if (!categoryID) {
      setErrorMessage("Velg en gyldig kategori!");
      return;
    }

    const newItem = {
      itemName: formData.title,
      itemDesc: formData.description,
      imageURL: formData.image ? URL.createObjectURL(formData.image) : null,
      price: formData.price,
      locationID: 1,
      categoryID: categoryID
    };

    try {
      const response = await fetch('http://localhost:8080/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });

      if (response.ok) {
        navigate('/confirmation'); // ✅ Redirect to confirmation page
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
            <label htmlFor="price" className="form-label">Pris per dag</label>
            <input type="number" id="price" name="price" value={formData.price} onChange={handleInputChange} className="form-input" min="0" step="0.01" required />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">Informasjon</label>
            <textarea id="description" name="description" value={formData.description} onChange={handleInputChange} className="form-textarea" required />
          </div>

          {errorMessage && <p className="error-message">{errorMessage}</p>} {/* ✅ Show error below submit button */}

          <button type="submit" className="submit-button">Publiser</button>
        </div>
      </form>
    </div>
  );
};

export default NewObject;
