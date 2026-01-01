import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(cart);
  }, []);

  const removeFromCart = (index) => {
    const newCart = cartItems.filter((_, i) => i !== index);
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.totalPrice, 0);
  };

  const handleAddressChange = (e) => {
    setDeliveryAddress({
      ...deliveryAddress,
      [e.target.name]: e.target.value
    });
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    if (!deliveryAddress.street || !deliveryAddress.city || !deliveryAddress.phone) {
      alert('Please fill in all required delivery information');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          base: item.base._id,
          sauce: item.sauce._id,
          cheese: item.cheese._id,
          veggies: item.veggies.map(v => v._id),
          meats: item.meats.map(m => m._id),
          quantity: item.quantity
        })),
        deliveryAddress
      };

      const response = await api.post('/orders', orderData);
      
      // For test payment, we'll use the test payment endpoint
      await api.post('/payment/test-payment', { orderId: response.data._id });
      
      localStorage.removeItem('cart');
      navigate('/orders');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <h2>Your Cart</h2>
          <p>Your cart is empty!</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/customize-pizza')}
          >
            Create a Pizza
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Your Cart</h2>
        
        {/* Cart Items */}
        <div style={{ marginBottom: '30px' }}>
          {cartItems.map((item, index) => (
            <div key={index} style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px', 
              marginBottom: '15px',
              backgroundColor: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h4>Custom Pizza #{index + 1}</h4>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0' }}>
                    <li><strong>Base:</strong> {item.base?.name}</li>
                    <li><strong>Sauce:</strong> {item.sauce?.name}</li>
                    <li><strong>Cheese:</strong> {item.cheese?.name}</li>
                    {item.veggies && item.veggies.length > 0 && (
                      <li><strong>Veggies:</strong> {item.veggies.map(v => v.name).join(', ')}</li>
                    )}
                    {item.meats && item.meats.length > 0 && (
                      <li><strong>Meats:</strong> {item.meats.map(m => m.name).join(', ')}</li>
                    )}
                  </ul>
                  <h4 style={{ color: '#ff6b35' }}>₹{item.totalPrice}</h4>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => removeFromCart(index)}
                  style={{ padding: '8px 16px' }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Delivery Address */}
        <div style={{ marginBottom: '30px' }}>
          <h3>Delivery Information</h3>
          <div className="grid grid-2">
            <div className="form-group">
              <label htmlFor="street">Street Address *</label>
              <input
                type="text"
                id="street"
                name="street"
                value={deliveryAddress.street}
                onChange={handleAddressChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="city">City *</label>
              <input
                type="text"
                id="city"
                name="city"
                value={deliveryAddress.city}
                onChange={handleAddressChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="state">State</label>
              <input
                type="text"
                id="state"
                name="state"
                value={deliveryAddress.state}
                onChange={handleAddressChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="zipCode">Zip Code</label>
              <input
                type="text"
                id="zipCode"
                name="zipCode"
                value={deliveryAddress.zipCode}
                onChange={handleAddressChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={deliveryAddress.phone}
                onChange={handleAddressChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '20px', 
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Total Amount:</h3>
            <h3 style={{ color: '#ff6b35' }}>₹{getTotalPrice()}</h3>
          </div>
          <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
            Test Mode: Payment will be processed automatically
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '15px' }}>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/customize-pizza')}
          >
            Add More Items
          </button>
          <button
            className="btn btn-primary"
            onClick={placeOrder}
            disabled={loading}
            style={{ flex: 1 }}
          >
            {loading ? 'Placing Order...' : 'Place Order (Test Payment)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
