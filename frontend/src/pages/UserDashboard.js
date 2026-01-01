import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const UserDashboard = () => {
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      const productsByCategory = response.data.reduce((acc, product) => {
        if (!acc[product.category]) {
          acc[product.category] = [];
        }
        acc[product.category].push(product);
        return acc;
      }, {});
      setProducts(productsByCategory);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading pizza varieties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Welcome to Pizza Dashboard! 🍕</h2>
        <p style={{ marginBottom: '30px' }}>Explore our delicious pizza varieties and create your custom pizza!</p>
        
        <div style={{ marginBottom: '30px' }}>
          <Link to="/customize-pizza" className="btn btn-primary" style={{ fontSize: '18px', padding: '15px 30px' }}>
            Create Custom Pizza
          </Link>
        </div>

        <h3>Available Pizza Varieties</h3>
        
        {/* Pizza Bases */}
        <div className="mb-3">
          <h4>🍕 Pizza Bases</h4>
          <div className="grid grid-3">
            {products.base?.map(product => (
              <div key={product._id} className="pizza-option">
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🍕</div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="price">₹{product.price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sauces */}
        <div className="mb-3">
          <h4>🥫 Sauces</h4>
          <div className="grid grid-3">
            {products.sauce?.map(product => (
              <div key={product._id} className="pizza-option">
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🥫</div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="price">₹{product.price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cheeses */}
        <div className="mb-3">
          <h4>🧀 Cheeses</h4>
          <div className="grid grid-3">
            {products.cheese?.map(product => (
              <div key={product._id} className="pizza-option">
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🧀</div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="price">₹{product.price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Veggies */}
        <div className="mb-3">
          <h4>🥬 Fresh Veggies</h4>
          <div className="grid grid-4">
            {products.veggie?.map(product => (
              <div key={product._id} className="pizza-option">
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🥬</div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="price">₹{product.price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Meats */}
        <div className="mb-3">
          <h4>🥩 Premium Meats</h4>
          <div className="grid grid-3">
            {products.meat?.map(product => (
              <div key={product._id} className="pizza-option">
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🥩</div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="price">₹{product.price}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
