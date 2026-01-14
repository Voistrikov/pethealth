import React from 'react';
import { PawPrint } from 'lucide-react';
import '../styles/VetCards.css'; // Import το νέο CSS

const PetInfoCard = ({ pet }) => {
  if (!pet) return null;

  // Helper function για την ηλικία (μεταφέρθηκε εδώ)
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

  return (
    <div className="info-card">
      <div className="card-header-pill">
        <PawPrint size={20} color="#e67e22" />
        <span>Στοιχεία Κατοικιδίου</span>
      </div>

      <div className="card-content">
        <img
          src={pet.image || "/assets/pets/default-pet.jpg"}
          alt={pet.name}
          className="pet-image-large"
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