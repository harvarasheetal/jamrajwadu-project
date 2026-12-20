import React, { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, LogOut, PlusCircle, LayoutDashboard, Heart, ShieldAlert, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="logo">
          <img src="/logo5.png" alt="EasySell" />
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`} onClick={() => setMenuOpen(false)}>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>

          {user ? (
            <>
              {/* Wishlist Link */}
              <Link to="/dashboard/wishlist" className="nav-link flex-center" title="Favorites" style={{ gap: '4px' }}>
                <Heart size={18} />
                <span>Favorites</span>
              </Link>

              {/* Sell Button */}
              <Link to="/dashboard/add-listing" className="btn btn-primary btn-sm flex-center">
                <PlusCircle size={16} />
                Sell Now
              </Link>

              {/* Admin Panel Link */}
              {user.role === 'admin' && (
                <NavLink to="/admin" className={({ isActive }) => `nav-link flex-center ${isActive ? 'active' : ''}`} style={{ gap: '4px' }}>
                  <ShieldAlert size={18} />
                  <span>Admin Panel</span>
                </NavLink>
              )}

              {/* Dashboard Link */}
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link flex-center ${isActive ? 'active' : ''}`} style={{ gap: '4px' }}>
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>

              {/* Logged in User Menu */}
              <div className="nav-link flex-center" style={{ gap: '8px', cursor: 'pointer', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.25rem' }}>
                <User size={18} />
                <span style={{ fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
              </div>

              {/* Logout */}
              <button onClick={handleLogout} className="nav-link flex-center" style={{ gap: '4px', color: 'var(--error)' }} title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
