import React from 'react';
import { PawPrint, ChevronDown } from 'lucide-react';
import '../styles/InfoCards.css'; // Χρησιμοποιούμε τα ίδια styles

const PetSelector = ({ pets, onSelect }) => {
  return (
    <div className="info-card selector-card">
      <div className="card-header-pill">
        <PawPrint size={20} color="#e67e22" />
        <span>Στοιχεία Κατοικιδίου</span>
      </div>

      <div className="card-content selector-content">
        <h3 className="selector-title">Επιλογή Κατοικιδίου</h3>
        <p className="selector-subtitle">Ο ιδιοκτήτης έχει {pets.length} καταχωρημένα ζώα.</p>

        <div className="select-wrapper">
          <select 
            className="pet-dropdown" 
            onChange={(e) => {
              const selected = pets.find(p => p.pet_id === e.target.value);
              onSelect(selected);
            }}
            defaultValue=""
          >
            <option value="" disabled>Όνομα / Microchip / Είδος</option>
            {pets.map(pet => (
              <option key={pet.pet_id} value={pet.pet_id}>
                {pet.name} - {pet.microchip} ({pet.species === 'dog' ? 'Σκύλος' : 'Γάτα'})
              </option>
            ))}
          </select>
          <ChevronDown className="select-icon" size={20} />
        </div>
      </div>
    </div>
  );
};

export default PetSelector;