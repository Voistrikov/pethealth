import React from 'react';
import { FileText, Stethoscope, AlertTriangle, CheckCircle } from 'lucide-react';
import defaultDog from '../assets/default_dog.png';
import defaultCat from '../assets/default_cat.png';

// Προσθέσαμε το prop onCardClick
const MiniPetInfoCard = ({ pet, onHealthRecordClick, onVetVisitClick, onCardClick, onReportClick }) => {

  const getDefaultImage = (species) => {
    const s = species?.toLowerCase();
    if (s === 'dog' || s === 'σκύλος') return defaultDog;
    if (s === 'cat' || s === 'γάτα') return defaultCat;
  };

  const fallbackImage = getDefaultImage(pet.species);

  return (
    <div
      className="pet-mini-card"
      // 1. Προσθήκη onClick σε όλη την κάρτα
      onClick={() => onCardClick && onCardClick(pet)}
      style={{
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
        cursor: 'pointer' // 2. Αλλαγή κέρσορα σε pointer
      }}
    >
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
          src={pet.image || fallbackImage}
          alt={pet.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallbackImage;
          }}
        />
      </div>

      <h3 style={{ margin: '0 0 5px 0', color: '#333' }}>{pet.name}</h3>
      <p style={{ margin: '0 0 20px 0', fontSize: '0.9rem', color: '#777' }}>
        {pet.species === 'dog' ? 'Σκύλος' : (pet.species === 'cat' ? 'Γάτα' : pet.species)} • {pet.breed}
      </p>

      {/* Action Buttons Row */}
      <div style={{ display: 'flex', gap: '10px', width: '100%' }}>

        {/* Button 1: Health Record */}
        <button
          onClick={(e) => {
            e.stopPropagation(); // 3. Σταματάμε το κλικ να πάει στην κάρτα
            onHealthRecordClick(pet);
          }}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '10px',
            backgroundColor: '#FFF5EE',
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
          Βιβλιάριο Υγείας
        </button>

        {/* Button 2: Vet Visit */}
        <button
          onClick={(e) => {
            e.stopPropagation(); // 4. Σταματάμε το κλικ να πάει στην κάρτα
            onVetVisitClick(pet);
          }}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '10px',
            backgroundColor: '#E0F7FA',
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

        {/* Button 3: Report Missing/Found */}
        {onReportClick && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReportClick(pet);
            }}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              padding: '10px',
              backgroundColor: pet.status === 'missing' ? '#FFF3E0' : '#FEF2F2',
              border: pet.status === 'missing' ? '1px solid #FFE0B2' : '1px solid #FECACA',
              borderRadius: '8px',
              cursor: 'pointer',
              color: pet.status === 'missing' ? '#E65100' : '#991B1B',
              fontSize: '0.8rem',
              fontWeight: '600',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = pet.status === 'missing' ? '#FFE0B2' : '#FECACA'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = pet.status === 'missing' ? '#FFF3E0' : '#FEF2F2'}
          >
            {pet.status === 'missing' ? (
              <>
                <CheckCircle size={20} color="#E65100" />
                Δήλωση Εύρεσης
              </>
            ) : (
              <>
                <AlertTriangle size={20} color="#991B1B" />
                Δήλωση Απώλειας
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default MiniPetInfoCard;