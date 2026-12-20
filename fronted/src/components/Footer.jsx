import React from 'react';
import { Link } from 'react-router-dom';
const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo flex-center" style={{ justifyContent: 'flex-start', gap: '8px' }}>
              <img src="/logo5.png" alt="EasySell" />
            </div>
            <p style={{ lineHeight: 1.6, marginBottom: '1rem' }}>
              The premier marketplace for buying and selling quality used products. Trade easily, fast, and securely in your neighborhood.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Quick Links</h4>
            <div className="footer-links">
              <Link to="/" className="footer-link">Browse Items</Link>
              <Link to="/login" className="footer-link">Sign In</Link>
              <Link to="/register" className="footer-link">Register Account</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Trust & Safety</h4>
            <div className="footer-links">
              <span className="footer-link" style={{ cursor: 'pointer' }}>Community Guidelines</span>
              <span className="footer-link" style={{ cursor: 'pointer' }}>Terms of Service</span>
              <span className="footer-link" style={{ cursor: 'pointer' }}>Privacy Policy</span>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Contact Support</h4>
            <p style={{ lineHeight: 1.6 }}>
              Have questions or need support?<br />
              <br />
              Hours: Mon - Fri, 9 AM - 6 PM
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} EasySell. All rights reserved. Trade responsibly.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
