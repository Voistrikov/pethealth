import React from 'react';
import { PawPrint, ArrowLeft } from 'lucide-react'; // Προσθήκη ArrowLeft
import '../styles/VetCards.css';
import defaultDogImage from '../assets/default_dog.png';
import defaultCatImage from '../assets/default_cat.png';

// Προσθήκη του prop 'onBack'
const PetInfoCard = ({ pet, onBack }) => {
  if (!pet) return null;

  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return `${age} ετών`;
  };

  // Συνάρτηση για όταν δεν βρίσκεται η εικόνα
  const defaultPetImage = (e) => {
    e.target.onerror = null;
    // Βάζουμε μια generic εικόνα ή ένα placeholder
    if (pet.species === 'Σκύλος') {
      e.target.src = defaultDogImage; // Παράδειγμα placeholder για σκύλο
    } else {
      e.target.src = defaultCatImage; // Παράδειγμα placeholder για γάτα
    }
  };

  return (
    <div className="info-card">
      <div className="card-header-pill">
        {/* Αν υπάρχει η λειτουργία onBack, εμφανίζουμε το βελάκι */}
        {onBack && (
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              marginRight: '8px',
              display: 'flex',
              alignItems: 'center',
              color: '#555'
            }}
            title="Επιστροφή στη λίστα"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        <PawPrint size={20} color="#e67e22" />
        <span style={{ marginLeft: onBack ? '0' : '8px' }}>Στοιχεία Κατοικιδίου</span>
      </div>

      <div className="card-content">
        <img
          src={pet.image || defaultPetImage}
          className="pet-image-large"
          onError={defaultPetImage}          
        />

        <table className="data-table">
          <tbody>
            <tr><td className="label">Microchip</td><td className="value">{pet.microchip}</td></tr>
            <tr><td className="label">Είδος Ζώου</td><td className="value">{pet.species === 'dog' ? 'Σκύλος' : 'Γάτα'}</td></tr>
            <tr><td className="label">Όνομα</td><td className="value">{pet.name}</td></tr>
            <tr><td className="label">Φύλο</td><td className="value">{pet.gender === 'male' ? 'Αρσενικό' : 'Θηλυκό'}</td></tr>
            <tr><td className="label">Ράτσα</td><td className="value">{pet.breed}</td></tr>
            <tr><td className="label">Χρώμα</td><td className="value">{pet.color}</td></tr>
            <tr><td className="label">Ημ/νία Γέννησης</td><td className="value">{pet.birth_date}</td></tr>
            <tr><td className="label">Ηλικία</td><td className="value">{calculateAge(pet.birth_date)}</td></tr>
            <tr><td className="label">Βάρος</td><td className="value">{pet.weight_kg} kg</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PetInfoCard;