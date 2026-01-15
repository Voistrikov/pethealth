import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronDown } from 'lucide-react';
import '../../styles/ComponentsLayout.css';
// 1. Import το Hook του Context
import { useVetPatient } from '../VetPatientContext'; 

const VetNavbar = ({ isPatientFound = false }) => {
  const location = useLocation();
  const [isPatientsOpen, setIsPatientsOpen] = useState(false);
  const timeoutRef = useRef(null);
  
  // 2. Παίρνουμε το selectedPet από το Context
  const { selectedPet } = useVetPatient();

  // 3. Καθορίζουμε αν τα μενού θα είναι ενεργά:
  // Είναι ενεργά αν μας το πει το prop (isPatientFound) Ή αν υπάρχει pet στο Context
  const enableSubMenu = isPatientFound || !!selectedPet;

  const isPatientsActive = location.pathname.includes('/vet/my-patient');

  useEffect(() => {
    if (isPatientsActive) {
      setIsPatientsOpen(true);
    }
  }, [isPatientsActive]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsPatientsOpen(true);
  };

  const handleMouseLeave = () => {
    if (isPatientsActive) return;
    timeoutRef.current = setTimeout(() => {
      setIsPatientsOpen(false);
    }, 400);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="app-sidebar">
      <ul className="nav-list">
        
        {/* 1. Το Προφίλ μου */}
        <li>
          <Link to="/vet/my-profile" className={`nav-item ${isActive('/vet/my-profile') ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>το Προφίλ μου</span>
          </Link>
        </li>

        {/* 2. Ο Ασθενής μου */}
        <li onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          <Link 
            to="/vet/my-patient"
            className={`nav-item ${isPatientsActive ? 'active-green' : ''}`}
          >
            {isPatientsOpen ? <ChevronDown size={18} className="nav-icon" /> : <ChevronRight size={18} className="nav-icon" />}
            <span>ο Ασθενής μου</span>
          </Link>

          {/* Υπο-μενού */}
          {isPatientsOpen && (
            <ul 
              className="submenu"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {/* Αλλαγή: Χρησιμοποιούμε το enableSubMenu αντί για το isPatientFound */}
              <li>
                <Link 
                  to="/vet/my-patient/pet-record" 
                  className={`sub-item ${isActive('/vet/my-patient/pet-record') ? 'sub-active' : ''} ${!enableSubMenu ? 'disabled' : ''}`}
                >
                  <ChevronRight size={14} className="sub-icon" />
                  Κτηνιατρικός Φάκελος
                </Link>
              </li>
              <li>
                <Link 
                  to="/vet/my-patient/forms" 
                  className={`sub-item ${isActive('/vet/my-patient/forms') ? 'sub-active' : ''} ${!enableSubMenu ? 'disabled' : ''}`}
                >
                  <ChevronRight size={14} className="sub-icon" />
                  Δηλώσεις
                </Link>
              </li>
              <li>
                <Link 
                  to="/vet/my-patient/visit-history" 
                  className={`sub-item ${isActive('/vet/my-patient/visit-history') ? 'sub-active' : ''} ${!enableSubMenu ? 'disabled' : ''}`}
                >
                  <ChevronRight size={14} className="sub-icon" />
                  Ιστορικό Επισκέψεων
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* 3. Τα Ραντεβού μου */}
        <li>
          <Link to="/vet/my-appointments" className={`nav-item ${isActive('/vet/my-appointments') ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>τα Ραντεβού μου</span>
          </Link>
        </li>

        {/* 4. Οι Αξιολογήσεις μου */}
        <li>
          <Link to="/vet/my-reviews" className={`nav-item ${isActive('/vet/my-reviews') ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>οι Αξιολογήσεις μου</span>
          </Link>
        </li>

        {/* 5. Συχνές Ερωτήσεις */}
        <li>
          <Link to="/vet/faq" className={`nav-item ${isActive('/vet/faq') ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>Συχνές Ερωτήσεις</span>
          </Link>
        </li>

      </ul>
    </nav>
  );
};

export default VetNavbar;