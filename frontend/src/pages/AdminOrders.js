import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? response.data : order
        )
      );
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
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

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'order_received', label: 'Order Received' },
    { value: 'in_kitchen', label: 'In Kitchen' },
    { value: 'sent_to_delivery', label: 'Sent to Delivery' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'pending': 'order_received',
      'order_received': 'in_kitchen',
      'in_kitchen': 'sent_to_delivery',
      'sent_to_delivery': 'delivered'
    };
    return statusFlow[currentStatus];
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Order Management</h2>
        
        {/* Filter */}
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="filter" style={{ marginRight: '10px' }}>Filter by status:</label>
          <select
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="all">All Orders</option>
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div>
            {filteredOrders.map((order) => (
              <div key={order._id} style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '20px',
                backgroundColor: '#f8f9fa'
              }}>
                {/* Order Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                  <div>
                    <h4>Order #{order._id.slice(-8)}</h4>
                    <p style={{ margin: '5px 0', color: '#666' }}>
                      Customer: {order.user?.name || 'Unknown'}
                    </p>
                    <p style={{ margin: '5px 0', color: '#666' }}>
                      Email: {order.user?.email || 'Unknown'}
                    </p>
                    <p style={{ margin: '5px 0', color: '#666' }}>
                      Phone: {order.deliveryAddress?.phone || 'Not provided'}
                    </p>
                    <p style={{ margin: '5px 0', color: '#666' }}>
                      Date: {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {getStatusBadge(order.status)}
                    <h4 style={{ marginTop: '10px', color: '#ff6b35' }}>
                      ₹{order.totalAmount}
                    </h4>
                    <p style={{ margin: '5px 0', fontSize: '14px' }}>
                      {order.paymentStatus.toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Delivery Address */}
                {order.deliveryAddress && (
                  <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: 'white', borderRadius: '4px' }}>
                    <h5>Delivery Address:</h5>
                    <p style={{ margin: '5px 0', fontSize: '14px' }}>
                      {order.deliveryAddress.street}, {order.deliveryAddress.city}
                      {order.deliveryAddress.state && `, ${order.deliveryAddress.state}`}
                      {order.deliveryAddress.zipCode && ` - ${order.deliveryAddress.zipCode}`}
                    </p>
                  </div>
                )}

                {/* Order Items */}
                <div style={{ marginBottom: '15px' }}>
                  <h5>Order Items:</h5>
                  {order.items.map((item, index) => (
                    <div key={index} style={{
                      backgroundColor: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      marginBottom: '10px'
                    }}>
                      <h6>Custom Pizza #{index + 1}</h6>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '14px' }}>
                        <div><strong>Base:</strong> {item.base?.name}</div>
                        <div><strong>Sauce:</strong> {item.sauce?.name}</div>
                        <div><strong>Cheese:</strong> {item.cheese?.name}</div>
                        {item.veggies && item.veggies.length > 0 && (
                          <div><strong>Veggies:</strong> {item.veggies.map(v => v.name).join(', ')}</div>
                        )}
                        {item.meats && item.meats.length > 0 && (
                          <div><strong>Meats:</strong> {item.meats.map(m => m.name).join(', ')}</div>
                        )}
                        <div><strong>Quantity:</strong> {item.quantity}</div>
                        <div><strong>Price:</strong> ₹{item.price}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    Last updated: {formatDate(order.updatedAt)}
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {order.status !== 'delivered' && order.status !== 'cancelled' && getNextStatus(order.status) && (
                      <button
                        className="btn btn-primary"
                        onClick={() => updateOrderStatus(order._id, getNextStatus(order.status))}
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                      >
                        {getNextStatus(order.status).replace(/_/g, ' ').toUpperCase()}
                      </button>
                    )}
                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <button
                        className="btn btn-secondary"
                        onClick={() => updateOrderStatus(order._id, 'cancelled')}
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                      >
                        Cancel Order
                      </button>
                    )}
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

export default AdminOrders;
