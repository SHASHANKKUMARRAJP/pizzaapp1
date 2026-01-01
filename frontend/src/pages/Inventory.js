import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ quantity: '', threshold: '' });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await api.get('/inventory');
      setInventory(response.data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item._id);
    setEditForm({
      quantity: item.quantity,
      threshold: item.threshold
    });
  };

  const handleCancel = () => {
    setEditingItem(null);
    setEditForm({ quantity: '', threshold: '' });
  };

  const handleSave = async (productId) => {
    try {
      await api.put(`/inventory/${productId}`, {
        quantity: parseInt(editForm.quantity),
        threshold: parseInt(editForm.threshold)
      });
      
      setInventory(prevInventory =>
        prevInventory.map(item =>
          item.product._id === productId
            ? { ...item, quantity: parseInt(editForm.quantity), threshold: parseInt(editForm.threshold) }
            : item
        )
      );
      
      setEditingItem(null);
      setEditForm({ quantity: '', threshold: '' });
    } catch (error) {
      console.error('Error updating inventory:', error);
      alert('Failed to update inventory');
    }
  };

  const getStockStatus = (item) => {
    if (item.quantity <= item.threshold) {
      return { color: '#dc3545', text: 'Low Stock' };
    } else if (item.quantity <= item.threshold * 2) {
      return { color: '#ffc107', text: 'Medium Stock' };
    } else {
      return { color: '#28a745', text: 'Good Stock' };
    }
  };

  const getLowStockItems = () => {
    return inventory.filter(item => item.quantity <= item.threshold);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading inventory...</p>
        </div>
      </div>
    );
  }

  const lowStockItems = getLowStockItems();

  return (
    <div className="container">
      <div className="card">
        <h2>Inventory Management</h2>
        
        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <div style={{
            backgroundColor: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: '8px',
            padding: '15px',
            marginBottom: '30px'
          }}>
            <h4 style={{ color: '#721c24', marginBottom: '10px' }}>⚠️ Low Stock Alert</h4>
            <p style={{ color: '#721c24', margin: 0 }}>
              {lowStockItems.length} items need restocking:
            </p>
            <ul style={{ color: '#721c24', marginTop: '10px' }}>
              {lowStockItems.map(item => (
                <li key={item._id}>
                  {item.product.name} - {item.quantity} left (threshold: {item.threshold})
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Inventory Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Product</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Category</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Current Stock</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Threshold</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const stockStatus = getStockStatus(item);
                return (
                  <tr key={item._id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>
                      <div>
                        <strong>{item.product.name}</strong>
                        {item.product.description && (
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {item.product.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        textTransform: 'capitalize',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: '#e9ecef',
                        fontSize: '12px'
                      }}>
                        {item.product.category}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {editingItem === item._id ? (
                        <input
                          type="number"
                          value={editForm.quantity}
                          onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                          style={{ width: '80px', padding: '4px', textAlign: 'center' }}
                          min="0"
                        />
                      ) : (
                        <strong>{item.quantity}</strong>
                      )}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {editingItem === item._id ? (
                        <input
                          type="number"
                          value={editForm.threshold}
                          onChange={(e) => setEditForm({ ...editForm, threshold: e.target.value })}
                          style={{ width: '80px', padding: '4px', textAlign: 'center' }}
                          min="0"
                        />
                      ) : (
                        item.threshold
                      )}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: stockStatus.color + '20',
                        color: stockStatus.color
                      }}>
                        {stockStatus.text}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {editingItem === item._id ? (
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleSave(item.product._id)}
                            style={{ padding: '4px 12px', fontSize: '12px' }}
                          >
                            Save
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={handleCancel}
                            style={{ padding: '4px 12px', fontSize: '12px' }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-outline"
                          onClick={() => handleEdit(item)}
                          style={{ padding: '4px 12px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary Stats */}
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h4>Inventory Summary</h4>
          <div className="grid grid-4">
            <div style={{ textAlign: 'center' }}>
              <h5 style={{ color: '#28a745', marginBottom: '5px' }}>
                {inventory.filter(item => item.quantity > item.threshold * 2).length}
              </h5>
              <p style={{ margin: 0, fontSize: '14px' }}>Good Stock</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h5 style={{ color: '#ffc107', marginBottom: '5px' }}>
                {inventory.filter(item => item.quantity > item.threshold && item.quantity <= item.threshold * 2).length}
              </h5>
              <p style={{ margin: 0, fontSize: '14px' }}>Medium Stock</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h5 style={{ color: '#dc3545', marginBottom: '5px' }}>
                {lowStockItems.length}
              </h5>
              <p style={{ margin: 0, fontSize: '14px' }}>Low Stock</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h5 style={{ color: '#6c757d', marginBottom: '5px' }}>
                {inventory.reduce((sum, item) => sum + item.quantity, 0)}
              </h5>
              <p style={{ margin: 0, fontSize: '14px' }}>Total Items</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
