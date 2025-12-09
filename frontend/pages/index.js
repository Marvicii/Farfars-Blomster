import { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';
import Header from '../compontents/header';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <Header/>
      <h1>Farfars Blomster - Products</h1>
      
      {loading && <p>Loading products...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      {!loading && !error && (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
          {products.map(product => (
            <div key={product.id} style={{ 
              border: '1px solid #ddd', 
              padding: '1rem', 
              borderRadius: '8px' 
            }}>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <p>
                <strong>Price Range:</strong> ${product.min_price} - ${product.max_price}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#666' }}>
                Added: {new Date(product.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

