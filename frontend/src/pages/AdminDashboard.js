import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockItems: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ordersResponse, inventoryResponse] = await Promise.all([
        api.get('/orders'),
        api.get('/inventory/low-stock')
      ]);

      const orders = ordersResponse.data;
      const lowStockItems = inventoryResponse.data;

      const totalOrders = orders.length;
      const totalRevenue = orders
        .filter(order => order.paymentStatus === 'paid')
        .reduce((sum, order) => sum + order.totalAmount, 0);
      const pendingOrders = orders.filter(order => 
        order.status === 'pending' || order.status === 'order_received'
      ).length;

      setStats({
        totalOrders,
        totalRevenue,
        pendingOrders,
        lowStockItems: lowStockItems.length
      });

      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Admin Dashboard</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-4" style={{ marginBottom: '30px' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#ff6b35', marginBottom: '10px' }}>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#28a745', marginBottom: '10px' }}>₹{stats.totalRevenue}</h3>
            <p>Total Revenue</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#ffc107', marginBottom: '10px' }}>{stats.pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#dc3545', marginBottom: '10px' }}>{stats.lowStockItems}</h3>
            <p>Low Stock Items</p>
          </div>
        </div>

        {/* Low Stock Alert */}
        {stats.lowStockItems > 0 && (
          <div style={{
            backgroundColor: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: '8px',
            padding: '15px',
            marginBottom: '30px'
          }}>
            <h4 style={{ color: '#721c24', marginBottom: '10px' }}>⚠️ Low Stock Alert</h4>
            <p style={{ color: '#721c24', margin: 0 }}>
              You have {stats.lowStockItems} items running low on stock. 
              <a href="/admin/inventory" style={{ color: '#721c24', fontWeight: 'bold', marginLeft: '5px' }}>
                Manage Inventory →
              </a>
            </p>
          </div>
        )}

        {/* Recent Orders */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>Recent Orders</h3>
            <a href="/admin/orders" className="btn btn-outline">View All Orders</a>
          </div>
          
          {recentOrders.length === 0 ? (
            <p>No orders yet.</p>
          ) : (
            <div>
              {recentOrders.map((order) => (
                <div key={order._id} style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '15px',
                  backgroundColor: '#f8f9fa'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <h4>Order #{order._id.slice(-8)}</h4>
                      <p style={{ margin: '5px 0', color: '#666' }}>
                        Customer: {order.user?.name || 'Unknown'}
                      </p>
                      <p style={{ margin: '5px 0', color: '#666' }}>
                        Email: {order.user?.email || 'Unknown'}
                      </p>
                      <p style={{ margin: '5px 0', color: '#666' }}>
                        Date: {formatDate(order.createdAt)}
                      </p>
                      <p style={{ margin: '5px 0', fontWeight: 'bold' }}>
                        Items: {order.items.length} pizza(s)
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      {getStatusBadge(order.status)}
                      <h4 style={{ marginTop: '10px', color: '#ff6b35' }}>
                        ₹{order.totalAmount}
                      </h4>
                      <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                        {order.paymentStatus.toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
