import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronDown } from 'lucide-react';
import '../../styles/ComponentsLayout.css';

const OwnerNavbar = () => {
  const location = useLocation();
  
  const [isPetOpen, setIsPetOpen] = useState(false);
  const [isApptOpen, setIsApptOpen] = useState(false);
  const [hasSelectedPet, setHasSelectedPet] = useState(false);

  const petTimeoutRef = useRef(null);
  const apptTimeoutRef = useRef(null);

  // --- 1. ΕΛΕΓΧΟΣ ΕΠΙΛΕΓΜΕΝΟΥ ΚΑΤΟΙΚΙΔΙΟΥ ---
  const checkSelectedPet = () => {
    const storedPet = localStorage.getItem('selectedPetForView');
    setHasSelectedPet(!!storedPet);
  };

  useEffect(() => {
    // Έλεγχος κατά την αρχική φόρτωση
    checkSelectedPet();

    // Listener για αλλαγές στο URL
    checkSelectedPet();

    // Listener για το custom event 'petSelectionChange' από το Home Page
    const handlePetChange = () => checkSelectedPet();
    window.addEventListener('petSelectionChange', handlePetChange);

    // Listener για storage events (αν αλλάξει σε άλλο tab)
    window.addEventListener('storage', handlePetChange);

    return () => {
      window.removeEventListener('petSelectionChange', handlePetChange);
      window.removeEventListener('storage', handlePetChange);
    };
  }, [location]);


  // --- Logic για ενεργά μενού και hover ---
  const isPetActive = location.pathname.includes('/owner/my-pets');
  const isApptActive = location.pathname.includes('/owner/my-appointments');

  useEffect(() => {
    if (isPetActive) setIsPetOpen(true);
    if (isApptActive) setIsApptOpen(true);
  }, [isPetActive, isApptActive]);

  const handlePetEnter = () => { if (petTimeoutRef.current) clearTimeout(petTimeoutRef.current); setIsPetOpen(true); };
  const handlePetLeave = () => { if (isPetActive) return; petTimeoutRef.current = setTimeout(() => setIsPetOpen(false), 400); };

  const handleApptEnter = () => { if (apptTimeoutRef.current) clearTimeout(apptTimeoutRef.current); setIsApptOpen(true); };
  const handleApptLeave = () => { if (isApptActive) return; apptTimeoutRef.current = setTimeout(() => setIsApptOpen(false), 400); };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="app-sidebar">
      <ul className="nav-list">
        
        <li>
          <Link to="/owner/my-profile" className={`nav-item ${isActive('/owner/my-profile') ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>το Προφίλ μου</span>
          </Link>
        </li>

        {/* --- MENU: ΤΑ ΚΑΤΟΙΚΙΔΙΑ ΜΟΥ --- */}
        <li onMouseEnter={handlePetEnter} onMouseLeave={handlePetLeave}>
          <Link to="/owner/my-pets" className={`nav-item ${isPetActive ? 'active-green' : ''}`}>
            <ChevronRight size={18} className="nav-icon" />
            <span>τα Κατοικίδια μου</span>
          </Link>
        </li>

        <li onMouseEnter={handleApptEnter} onMouseLeave={handleApptLeave}>
          <Link to="/owner/my-appointments" className={`nav-item ${isApptActive ? 'active-green' : ''}`}>
             {isApptOpen ? <ChevronDown size={18} className="nav-icon"/> : <ChevronRight size={18} className="nav-icon"/>}
            <span>τα Ραντεβού μου</span>
          </Link>
          {isApptOpen && (
            <ul className="submenu" onMouseEnter={handleApptEnter} onMouseLeave={handleApptLeave}>
              <li><Link to="/owner/my-appointments/find-vet" className={`sub-item ${isActive('/owner/my-appointments/find-vet') ? 'sub-active' : ''}`}><ChevronRight size={14} className="sub-icon" />Αναζήτηση Κτηνιάτρου</Link></li>
              <li><Link to="/owner/my-appointments/visit-history" className={`sub-item ${isActive('/owner/my-appointments/visit-history') ? 'sub-active' : ''}`}><ChevronRight size={14} className="sub-icon" />Ιστορικό Επισκέψεων</Link></li>
            </ul>
          )}
        </li>

        <li><Link to="/owner/my-forms" className={`nav-item ${isActive('/owner/my-forms') ? 'active-green' : ''}`}><ChevronRight size={18} className="nav-icon" /><span>οι Δηλώσεις μου</span></Link></li>
        <li><Link to="/owner/my-reviews" className={`nav-item ${isActive('/owner/my-reviews') ? 'active-green' : ''}`}><ChevronRight size={18} className="nav-icon" /><span>οι Αξιολογήσεις μου</span></Link></li>
        <li><Link to="/owner/faq" className={`nav-item ${isActive('/owner/faq') ? 'active-green' : ''}`}><ChevronRight size={18} className="nav-icon" /><span>Συχνές Ερωτήσεις</span></Link></li>

      </ul>
    </nav>
  );
};

export default OwnerNavbar;