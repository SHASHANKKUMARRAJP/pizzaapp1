import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          🍕 Pizza App
        </Link>
        
        {isAuthenticated && (
          <ul className="navbar-nav">
            {user?.role === 'admin' ? (
              <>
                <li><Link to="/admin">Dashboard</Link></li>
                <li><Link to="/admin/inventory">Inventory</Link></li>
                <li><Link to="/admin/orders">Orders</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/dashboard">Dashboard</Link></li>
                <li><Link to="/customize-pizza">Create Pizza</Link></li>
                <li><Link to="/cart">Cart</Link></li>
                <li><Link to="/orders">My Orders</Link></li>
              </>
            )}
            <li>
              <span style={{ marginRight: '10px' }}>
                Welcome, {user?.name}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                Logout
              </button>
            </li>
          </ul>
        )}
        
        {!isAuthenticated && (
          <ul className="navbar-nav">
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
