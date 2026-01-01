import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const PizzaCustomization = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState({});
  const [selectedItems, setSelectedItems] = useState({
    base: null,
    sauce: null,
    cheese: null,
    veggies: [],
    meats: []
  });
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  const steps = ['base', 'sauce', 'cheese', 'veggies', 'meats'];
  const stepNames = {
    base: 'Choose Pizza Base',
    sauce: 'Choose Sauce',
    cheese: 'Choose Cheese',
    veggies: 'Select Veggies',
    meats: 'Select Meats (Optional)'
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    calculatePrice();
  }, [selectedItems]);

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

  const calculatePrice = () => {
    let price = 0;
    if (selectedItems.base) price += selectedItems.base.price;
    if (selectedItems.sauce) price += selectedItems.sauce.price;
    if (selectedItems.cheese) price += selectedItems.cheese.price;
    if (selectedItems.veggies) {
      price += selectedItems.veggies.reduce((sum, veggie) => sum + veggie.price, 0);
    }
    if (selectedItems.meats) {
      price += selectedItems.meats.reduce((sum, meat) => sum + meat.price, 0);
    }
    setTotalPrice(price);
  };

  const handleSingleSelect = (category, item) => {
    setSelectedItems(prev => ({
      ...prev,
      [category]: item
    }));
  };

  const handleMultiSelect = (category, item) => {
    setSelectedItems(prev => {
      const currentItems = prev[category] || [];
      const isSelected = currentItems.some(selected => selected._id === item._id);
      
      if (isSelected) {
        return {
          ...prev,
          [category]: currentItems.filter(selected => selected._id !== item._id)
        };
      } else {
        return {
          ...prev,
          [category]: [...currentItems, item]
        };
      }
    });
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const addToCart = () => {
    const pizzaData = {
      ...selectedItems,
      totalPrice,
      quantity: 1
    };
    
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    existingCart.push(pizzaData);
    localStorage.setItem('cart', JSON.stringify(existingCart));
    
    navigate('/cart');
  };

  const isStepValid = () => {
    const currentCategory = steps[currentStep];
    if (currentCategory === 'meats') return true; // Meats are optional
    if (currentCategory === 'veggies') return true; // Veggies are optional
    return selectedItems[currentCategory] !== null;
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  const currentCategory = steps[currentStep];
  const currentProducts = products[currentCategory] || [];

  return (
    <div className="container">
      <div className="card">
        <h2>Create Your Custom Pizza</h2>
        
        {/* Progress Indicator */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            {steps.map((step, index) => (
              <div
                key={step}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '10px',
                  backgroundColor: index <= currentStep ? '#ff6b35' : '#e9ecef',
                  color: index <= currentStep ? 'white' : '#666',
                  borderRadius: index === 0 ? '8px 0 0 8px' : index === steps.length - 1 ? '0 8px 8px 0' : '0',
                  margin: '0 2px'
                }}
              >
                {stepNames[step]}
              </div>
            ))}
          </div>
        </div>

        {/* Current Step */}
        <h3>{stepNames[currentCategory]}</h3>
        
        <div className="grid grid-3" style={{ marginBottom: '30px' }}>
          {currentProducts.map(product => (
            <div
              key={product._id}
              className={`pizza-option ${
                (currentCategory === 'base' || currentCategory === 'sauce' || currentCategory === 'cheese')
                  ? selectedItems[currentCategory]?._id === product._id ? 'selected' : ''
                  : selectedItems[currentCategory]?.some(item => item._id === product._id) ? 'selected' : ''
              }`}
              onClick={() => {
                if (currentCategory === 'base' || currentCategory === 'sauce' || currentCategory === 'cheese') {
                  handleSingleSelect(currentCategory, product);
                } else {
                  handleMultiSelect(currentCategory, product);
                }
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>
                {currentCategory === 'base' && '🍕'}
                {currentCategory === 'sauce' && '🥫'}
                {currentCategory === 'cheese' && '🧀'}
                {currentCategory === 'veggies' && '🥬'}
                {currentCategory === 'meats' && '🥩'}
              </div>
              <h4>{product.name}</h4>
              <p>{product.description}</p>
              <div className="price">₹{product.price}</div>
            </div>
          ))}
        </div>

        {/* Price Summary */}
        <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h4>Current Selection:</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {selectedItems.base && <li>Base: {selectedItems.base.name} - ₹{selectedItems.base.price}</li>}
            {selectedItems.sauce && <li>Sauce: {selectedItems.sauce.name} - ₹{selectedItems.sauce.price}</li>}
            {selectedItems.cheese && <li>Cheese: {selectedItems.cheese.name} - ₹{selectedItems.cheese.price}</li>}
            {selectedItems.veggies && selectedItems.veggies.length > 0 && (
              <li>Veggies: {selectedItems.veggies.map(v => v.name).join(', ')} - ₹{selectedItems.veggies.reduce((sum, v) => sum + v.price, 0)}</li>
            )}
            {selectedItems.meats && selectedItems.meats.length > 0 && (
              <li>Meats: {selectedItems.meats.map(m => m.name).join(', ')} - ₹{selectedItems.meats.reduce((sum, m) => sum + m.price, 0)}</li>
            )}
          </ul>
          <h3>Total Price: ₹{totalPrice}</h3>
        </div>

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button
            className="btn btn-secondary"
            onClick={prevStep}
            disabled={currentStep === 0}
          >
            Previous
          </button>
          
          {currentStep === steps.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={addToCart}
              disabled={!selectedItems.base || !selectedItems.sauce || !selectedItems.cheese}
            >
              Add to Cart
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={nextStep}
              disabled={!isStepValid()}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PizzaCustomization;
