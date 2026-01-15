import React from 'react';
import { Search } from 'lucide-react';
import '../../styles/VetPatientSearch.css'; 

const VetPatientSearch = ({ inputs, onInputChange, onSearch }) => {
  return (
    <div className="search-view-container">
      {/* Panel Αναζήτησης */}
      <div className="search-panel">
        
        <div className="search-header">
          <div className="search-icon-wrapper">
            <Search size={24} color="#329576" />
          </div>
          <h2 className="search-header-title">Αναζήτηση Κατοικιδίου</h2>
        </div>

        <p className="search-title">Αναζήτηση με Microchip Κατοικιδίου</p>
        <div className="search-input-wrapper">
          <input
            type="text"
            name="microchip"
            className="search-input"
            placeholder="Microchip"
            value={inputs.microchip}
            onChange={onInputChange}
            onKeyDown={(e) => e.key === 'Enter' && onSearch('microchip')}
          />
          <button className="search-icon-btn" onClick={() => onSearch('microchip')}>
            <Search size={20} />
          </button>
        </div>

        <div className="search-divider">ή</div>

        <p className="search-title">Αναζήτηση με ΑΦΜ Ιδιοκτήτη</p>
        <div className="search-input-wrapper">
          <input
            type="text"
            name="afm"
            className="search-input"
            placeholder="ΑΦΜ"
            value={inputs.afm}
            onChange={onInputChange}
            onKeyDown={(e) => e.key === 'Enter' && onSearch('afm')}
          />
          <button className="search-icon-btn" onClick={() => onSearch('afm')}>
            <Search size={20} />
          </button>
        </div>
      </div>

      {/* Εικόνα / Illustration */}
      <div className="illustration-panel">
        <img
          src="/assets/vet-illustration.png"
          alt="Vet Illustration"
          className="illustration-img"
          onError={(e) => { e.target.style.display = 'none' }}
        />
      </div>
    </div>
  );
};

export default VetPatientSearch;