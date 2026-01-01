import React, { useState, useEffect } from 'react';
import api from '../services/api';
import io from 'socket.io-client';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    
    const socket = io('http://localhost:5000');
    
    socket.on('orderStatusUpdate', (data) => {
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order._id === data.orderId 
            ? { ...order, status: data.status }
            : order
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClass = `status-badge status-${status}`;
    const statusText = status.replace(/_/g, ' ').toUpperCase();
    return <span className={statusClass}>{statusText}</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>My Orders</h2>
        
        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>You haven't placed any orders yet.</p>
            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/customize-pizza'}
            >
              Create Your First Pizza
            </button>
          </div>
        ) : (
          <div>
            {orders.map((order) => (
              <div key={order._id} style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '20px',
                backgroundColor: '#f8f9fa'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                  <div>
                    <h4>Order #{order._id.slice(-8)}</h4>
                    <p style={{ color: '#666', fontSize: '14px' }}>
                      Placed on: {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {getStatusBadge(order.status)}
                    <h4 style={{ marginTop: '10px', color: '#ff6b35' }}>
                      ₹{order.totalAmount}
                    </h4>
                  </div>
                </div>

                {/* Order Items */}
                <div style={{ marginBottom: '15px' }}>
                  <h5>Items:</h5>
                  {order.items.map((item, index) => (
                    <div key={index} style={{
                      backgroundColor: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      marginBottom: '10px'
                    }}>
                      <h6>Custom Pizza #{index + 1}</h6>
                      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', fontSize: '14px' }}>
                        <li><strong>Base:</strong> {item.base?.name}</li>
                        <li><strong>Sauce:</strong> {item.sauce?.name}</li>
                        <li><strong>Cheese:</strong> {item.cheese?.name}</li>
                        {item.veggies && item.veggies.length > 0 && (
                          <li><strong>Veggies:</strong> {item.veggies.map(v => v.name).join(', ')}</li>
                        )}
                        {item.meats && item.meats.length > 0 && (
                          <li><strong>Meats:</strong> {item.meats.map(m => m.name).join(', ')}</li>
                        )}
                        <li><strong>Quantity:</strong> {item.quantity}</li>
                        <li><strong>Price:</strong> ₹{item.price}</li>
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Delivery Information */}
                {order.deliveryAddress && (
                  <div style={{ marginBottom: '15px' }}>
                    <h5>Delivery Address:</h5>
                    <p style={{ fontSize: '14px', margin: 0 }}>
                      {order.deliveryAddress.street}, {order.deliveryAddress.city}
                      {order.deliveryAddress.state && `, ${order.deliveryAddress.state}`}
                      {order.deliveryAddress.zipCode && ` - ${order.deliveryAddress.zipCode}`}
                      <br />
                      Phone: {order.deliveryAddress.phone}
                    </p>
                  </div>
                )}

                {/* Payment Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: order.paymentStatus === 'paid' ? '#d4edda' : '#f8d7da',
                      color: order.paymentStatus === 'paid' ? '#155724' : '#721c24'
                    }}>
                      {order.paymentStatus.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    Last updated: {formatDate(order.updatedAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
