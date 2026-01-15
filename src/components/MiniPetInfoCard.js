import React from 'react';
import { FileText, Stethoscope } from 'lucide-react';

// Import των default εικόνων
// Βεβαιώσου ότι τα ονόματα των αρχείων ταιριάζουν με αυτά που έχεις στον φάκελο assets
import defaultDog from '../assets/default_dog.png';
import defaultCat from '../assets/default_cat.png';

const MiniPetInfoCard = ({ pet, onHealthRecordClick, onVetVisitClick }) => {

  // Συνάρτηση που επιστρέφει τη σωστή default εικόνα ανάλογα με το είδος
  const getDefaultImage = (species) => {
    // Μετατροπή σε πεζά για σιγουριά και έλεγχος
    const s = species?.toLowerCase();
    
    if (s === 'dog' || s === 'σκύλος') {
      return defaultDog;
    } 
    if (s === 'cat' || s === 'γάτα') {
      return defaultCat;
    }
  };

  const fallbackImage = getDefaultImage(pet.species);

  return (
    <div className="pet-mini-card" style={{
      minWidth: '280px',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      border: '1px solid #f0f0f0',
      transition: 'transform 0.2s',
      cursor: 'default'
    }}>
      {/* Pet Image Circle */}
      <div style={{
        width: '80px', 
        height: '80px', 
        borderRadius: '50%', 
        overflow: 'hidden', 
        marginBottom: '10px', 
        border: '3px solid #FFF5EE',
        backgroundColor: '#fafafa'
      }}>
        <img 
          // Αν υπάρχει pet.image το βάζουμε, αλλιώς βάζουμε το fallback
          src={pet.image || fallbackImage} 
          alt={pet.name} 
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
          // Αν η εικόνα (ακόμα και η custom) δεν φορτώσει (404), βάζουμε το fallback
          onError={(e) => {
            e.target.onerror = null; // Αποφυγή infinite loop
            e.target.src = fallbackImage;
          }}
        />
      </div>

      {/* Pet Name & Details */}
      <h3 style={{margin: '0 0 5px 0', color: '#333'}}>{pet.name}</h3>
      <p style={{margin: '0 0 20px 0', fontSize: '0.9rem', color: '#777'}}>
        {pet.species === 'dog' ? 'Σκύλος' : (pet.species === 'cat' ? 'Γάτα' : pet.species)} • {pet.breed}
      </p>

      {/* Action Buttons Row */}
      <div style={{display: 'flex', gap: '10px', width: '100%'}}>
          
        {/* Button 1: Health Record */}
        <button 
          onClick={() => onHealthRecordClick(pet)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '10px',
            backgroundColor: '#FFF5EE', // Beige background
            border: '1px solid #EADBC8',
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#555',
            fontSize: '0.8rem',
            fontWeight: '600',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#faebd7'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#FFF5EE'}
        >
          <FileText size={20} color="#329576" />
          Βιβλιάριο
        </button>

        {/* Button 2: Vet Visit */}
        <button 
          onClick={() => onVetVisitClick(pet)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '10px',
            backgroundColor: '#E0F7FA', // Light Cyan background
            border: '1px solid #B2EBF2',
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#006064',
            fontSize: '0.8rem',
            fontWeight: '600',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#B2EBF2'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#E0F7FA'}
        >
          <Stethoscope size={20} color="#0097A7" />
          Επίσκεψη
        </button>
      </div>
    </div>
  );
};

export default MiniPetInfoCard;