import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './AddListingPage.css';

const ImageUploadIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
    </svg>
);

const AddListingPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        description: '',
        cover_image: '',
        condition: 'Good',
        rental_price: '',
        sale_price: '',
        category: 'Fiction'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await api.post('/marketplace/books', {
                ...formData,
                rental_price: Number(formData.rental_price),
                sale_price: formData.sale_price ? Number(formData.sale_price) : undefined
            });
            navigate('/dashboard'); // Go to dashboard on success
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create listing');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-listing-page list-bg">
            <div className="container add-listing-container">
                <div className="add-listing-header">
                    <h1 className="add-listing-title">List a Book</h1>
                    <p className="add-listing-sub">Share your books with the community and earn by renting or selling.</p>
                </div>

                {error && <div className="error-alert">{error}</div>}

                <form onSubmit={handleSubmit} className="add-listing-form">
                    
                    <div className="form-section image-section">
                        <div className="image-preview">
                            {formData.cover_image ? (
                                <img src={formData.cover_image} alt="Cover preview" />
                            ) : (
                                <div className="image-placeholder">
                                    <ImageUploadIcon />
                                    <span>Image Preview</span>
                                </div>
                            )}
                        </div>
                        <div className="form-group flex-1">
                            <label>Cover Image URL</label>
                            <input
                                type="url"
                                name="cover_image"
                                value={formData.cover_image}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                                required
                            />
                            <p className="form-hint">Provide a high-quality image URL of the actual book cover.</p>
                        </div>
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Book Title</label>
                            <input type="text" name="title" value={formData.title} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Author</label>
                            <input type="text" name="author" value={formData.author} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Share a brief synopsis or details about this specific copy..."
                            required
                        />
                    </div>

                    <div className="form-grid info-grid">
                        <div className="form-group">
                            <label>Category</label>
                            <select name="category" value={formData.category} onChange={handleChange}>
                                <option>Fiction</option>
                                <option>Non-Fiction</option>
                                <option>Science</option>
                                <option>History</option>
                                <option>Biography</option>
                                <option>Fantasy</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Condition</label>
                            <select name="condition" value={formData.condition} onChange={handleChange}>
                                <option>New</option>
                                <option>Like New</option>
                                <option>Good</option>
                                <option>Acceptable</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Rental Price ($/day)</label>
                            <input 
                                type="number" 
                                name="rental_price" 
                                value={formData.rental_price} 
                                onChange={handleChange} 
                                min="0" step="0.5" 
                                placeholder="1.50" 
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label>Sale Price ($ optional)</label>
                            <input 
                                type="number" 
                                name="sale_price" 
                                value={formData.sale_price} 
                                onChange={handleChange} 
                                min="0" step="0.5" 
                                placeholder="15.00" 
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Publishing...' : 'Publish Listing'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddListingPage;
