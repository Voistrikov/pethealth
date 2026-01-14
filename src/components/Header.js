import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, User, ChevronDown } from 'lucide-react';
import logo from '../assets/logo.png';
import { useAuth } from './AuthContext';
import '../styles/ComponentsLayout.css';

const Header = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  // --- ΕΝΗΜΕΡΩΜΕΝΗ ΣΥΝΑΡΤΗΣΗ ---
  // Ελέγχει αν το path είναι ενεργό, κοιτώντας ΚΑΙ το URL ΚΑΙ το ιστορικό (state)
  const isActive = (path) => {
    // 1. Έλεγχος βάσει URL (π.χ. αν είμαστε ήδη μέσα στο /vet/...)
    if (location.pathname.startsWith(path)) {
      return true;
    }

    // 2. Έλεγχος βάσει Breadcrumb State (για τη σελίδα Login/Register)
    // Αν το location.state έχει breadcrumbTrail, ψάχνουμε αν περιέχει το path
    const trail = location.state?.breadcrumbTrail;
    if (trail && Array.isArray(trail)) {
      // Ελέγχουμε αν υπάρχει κάποιο βήμα στο ιστορικό που να έχει url ίσο με το path
      return trail.some(item => item.url === path);
    }

    return false;
  };

  return (
    <header className="ph-header">
      <div className="line"></div>
      
      <div className="ph-container">

        {/* Αριστερό μέρος: Λογότυπο */}
        <div className="ph-logo-wrapper">
          <Link to="/">
            <img src={logo} alt="PetHealth Logo" className="ph-logo" />
          </Link>
        </div>

        {/* Κεντρικό μέρος: Μενού πλοήγησης */}
        <nav className="ph-nav">
          <Link to="/vet"
            className={`ph-nav-btn ${isActive('/vet') ? 'active' : ''}`}
          >
            Κτηνίατρος
          </Link>

          <Link to="/owner"
            className={`ph-nav-btn ${isActive('/owner') ? 'active' : ''}`}
          >
            Ιδιοκτήτης
          </Link>

          <Link to="/missing-pets"
            className={`ph-nav-btn ${isActive('/missing-pets') ? 'active' : ''}`}
          >
            Αγνοούμενα Κατοικίδια
          </Link>
        </nav>

        {/* Δεξί μέρος: Authentication */}
        <div className="ph-auth">
          {user ? (
            // --- LOGGED IN STATE ---
            <div className="user-menu-container">
              <button
                className="user-btn"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <User size={18} />
                <span className="username-text">{user.username}</span>
                <ChevronDown size={16} />
              </button>

              {showDropdown && (
                <div className="dropdown-menu">
                  <button onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }} className="dropdown-item">
                    <LogOut size={16} /> Αποσύνδεση
                  </button>
                </div>
              )}
            </div>
          ) : (
            // --- GUEST STATE ---
            <Link to="/login" className="ph-login-btn">
              Σύνδεση
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;