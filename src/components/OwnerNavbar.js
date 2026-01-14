import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronDown } from 'lucide-react';
import '../styles/ComponentsLayout.css';

const OwnerNavbar = () => {
  const location = useLocation();
  
  // State για τα δύο Dropdowns
  const [isPetOpen, setIsPetOpen] = useState(false);
  const [isApptOpen, setIsApptOpen] = useState(false);

  // Refs για τα Timers (καθυστέρηση κλεισίματος)
  const petTimeoutRef = useRef(null);
  const apptTimeoutRef = useRef(null);

  // --- ΕΛΕΓΧΟΣ ΕΝΕΡΓΩΝ ΔΙΑΔΡΟΜΩΝ ---
  // Ελέγχουμε αν είμαστε σε σελίδες που ανήκουν στις κατηγορίες
  const isPetActive = location.pathname.includes('/owner/my-pets');
  const isApptActive = location.pathname.includes('/owner/my-appointments');

  // --- SYNC STATE WITH LOCATION ---
  // Αν είμαστε μέσα στην κατηγορία, κρατάμε το μενού ανοιχτό
  useEffect(() => {
    if (isPetActive) setIsPetOpen(true);
    if (isApptActive) setIsApptOpen(true);
  }, [isPetActive, isApptActive]);


  // --- HANDLERS ΓΙΑ "ΤΟ ΚΑΤΟΙΚΙΔΙΟ ΜΟΥ" ---
  const handlePetEnter = () => {
    if (petTimeoutRef.current) clearTimeout(petTimeoutRef.current);
    setIsPetOpen(true);
  };

  const handlePetLeave = () => {
    if (isPetActive) return; // Μην κλείνεις αν είμαστε ενεργοί
    petTimeoutRef.current = setTimeout(() => setIsPetOpen(false), 400);
  };


  // --- HANDLERS ΓΙΑ "ΤΑ ΡΑΝΤΕΒΟΥ ΜΟΥ" ---
  const handleApptEnter = () => {
    if (apptTimeoutRef.current) clearTimeout(apptTimeoutRef.current);
    setIsApptOpen(true);
  };

  const handleApptLeave = () => {
    if (isApptActive) return; // Μην κλείνεις αν είμαστε ενεργοί
    apptTimeoutRef.current = setTimeout(() => setIsApptOpen(false), 400);
  };


  // Helper για active class σε απλά links
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="app-sidebar">
      <ul className="nav-list">
        
        {/* 1. Το Προφίλ μου */}
        <li>
          <Link 
            to="/owner/my-profile" 
            className={`nav-item ${isActive('/owner/my-profile') ? 'active-green' : ''}`}
          >
            <ChevronRight size={18} className="nav-icon" />
            <span>το Προφίλ μου</span>
          </Link>
        </li>

        {/* 2. Το Κατοικίδιο μου (Dropdown) */}
        <li onMouseEnter={handlePetEnter} onMouseLeave={handlePetLeave}>
          <Link 
            to="/owner/my-pets"
            className={`nav-item ${isPetActive ? 'active-green' : ''}`}
          >
            {isPetOpen ? <ChevronDown size={18} className="nav-icon"/> : <ChevronRight size={18} className="nav-icon"/>}
            <span>τα Κατοικίδια μου</span>
          </Link>

          {isPetOpen && (
            <ul className="submenu" onMouseEnter={handlePetEnter} onMouseLeave={handlePetLeave}>
              <li>
                <Link to="/owner/my-pets/pet-record" className={`sub-item ${isActive('/owner/my-pets/pet-record') ? 'sub-active' : ''}`}>
                  <ChevronRight size={14} className="sub-icon" />
                  Βιβλιάριο Υγείας
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* 3. Τα Ραντεβού μου (Dropdown) */}
        <li onMouseEnter={handleApptEnter} onMouseLeave={handleApptLeave}>
          <Link 
            to="/owner/my-appointments" 
            className={`nav-item ${isApptActive ? 'active-green' : ''}`}
          >
             {isApptOpen ? <ChevronDown size={18} className="nav-icon"/> : <ChevronRight size={18} className="nav-icon"/>}
            <span>τα Ραντεβού μου</span>
          </Link>

          {isApptOpen && (
            <ul className="submenu" onMouseEnter={handleApptEnter} onMouseLeave={handleApptLeave}>
              <li>
                <Link to="/owner/my-appointments/find-vet" className={`sub-item ${isActive('/owner/my-appointments/find-vet') ? 'sub-active' : ''}`}>
                  <ChevronRight size={14} className="sub-icon" />
                  Αναζήτηση Κτηνιάτρου
                </Link>
              </li>
              <li>
                <Link to="/owner/my-appointments/visit-history" className={`sub-item ${isActive('/owner/my-appointments/visit-history') ? 'sub-active' : ''}`}>
                  <ChevronRight size={14} className="sub-icon" />
                  Ιστορικό Επισκέψεων
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* 4. Οι Δηλώσεις μου */}
        <li>
          <Link 
            to="/owner/my-forms" 
            className={`nav-item ${isActive('/owner/my-forms') ? 'active-green' : ''}`}
          >
            <ChevronRight size={18} className="nav-icon" />
            <span>οι Δηλώσεις μου</span>
          </Link>
        </li>

        {/* 5. Οι Αξιολογήσεις μου */}
        <li>
          <Link 
            to="/owner/my-reviews" 
            className={`nav-item ${isActive('/owner/my-reviews') ? 'active-green' : ''}`}
          >
            <ChevronRight size={18} className="nav-icon" />
            <span>οι Αξιολογήσεις μου</span>
          </Link>
        </li>

        {/* 6. Συχνές Ερωτήσεις */}
        <li>
          <Link 
            to="/owner/faq" 
            className={`nav-item ${isActive('/owner/faq') ? 'active-green' : ''}`}
          >
            <ChevronRight size={18} className="nav-icon" />
            <span>Συχνές Ερωτήσεις</span>
          </Link>
        </li>

      </ul>
    </nav>
  );
};

export default OwnerNavbar;