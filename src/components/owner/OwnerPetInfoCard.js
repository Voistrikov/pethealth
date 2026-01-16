import React, { useState } from 'react';
import { PawPrint, Edit2, Save, X } from 'lucide-react';
import defaultDogImage from '../../assets/default_dog.png';
import defaultCatImage from '../../assets/default_cat.png';

const PetInfoCard = ({ pet, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(pet?.name || '');

  if (!pet) return null;

  // --- Helpers ---
  const calculateAge = (birthDate) => {
    if (!birthDate) return '-';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age > 0 ? `${age} ετών` : 'Λιγότερο από 1 έτος';
  };

  const getDefaultImage = () => {
    const s = pet.species?.toLowerCase();
    return (s === 'dog' || s === 'σκύλος') ? defaultDogImage : defaultCatImage;
  };

  // --- Handlers ---
  const handleEditClick = () => {
    setEditedName(pet.name); // Reset στο τρέχον όνομα
    setIsEditing(true);
  };

  const handleSaveClick = () => {
    if (onSave) {
        // Στέλνουμε πίσω μόνο το όνομα, κρατώντας τα υπόλοιπα ίδια
        onSave({ name: editedName }); 
        setIsEditing(false);
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setEditedName(pet.name);
  };

  return (
    <div className="pet-info-card" style={{
        background: 'white', borderRadius: '12px', padding: '20px',
        border: '1px solid #eee', display: 'flex', gap: '30px', alignItems: 'flex-start'
    }}>
      
      {/* Αριστερά: Εικόνα & Όνομα */}
      <div style={{width: '200px', textAlign: 'center'}}>
        <div style={{
            width: '150px', height: '150px', borderRadius: '50%', overflow: 'hidden', 
            margin: '0 auto 15px', border: '5px solid #fff5ee'
        }}>
            <img 
                src={pet.image || getDefaultImage()} 
                alt={pet.name}
                onError={(e) => { e.target.onerror = null; e.target.src = getDefaultImage(); }}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
        </div>

        {/* --- EDIT ONLY NAME --- */}
        {isEditing ? (
            <div style={{display:'flex', flexDirection:'column', gap:'5px'}}>
                <input 
                    type="text" 
                    value={editedName} 
                    onChange={(e) => setEditedName(e.target.value)}
                    style={{
                        padding: '8px', borderRadius: '6px', border: '1px solid #2D9CDB', 
                        textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', width: '100%'
                    }}
                />
                <div style={{display:'flex', gap:'5px', justifyContent:'center'}}>
                    <button onClick={handleSaveClick} style={{background:'green', color:'white', border:'none', borderRadius:'4px', padding:'4px 8px', cursor:'pointer'}}><Save size={14}/> Αποθήκευση</button>
                    <button onClick={handleCancelClick} style={{background:'#d32f2f', color:'white', border:'none', borderRadius:'4px', padding:'4px 8px', cursor:'pointer'}}><X size={14}/> Ακύρωση</button>
                </div>
            </div>
        ) : (
            <div style={{position: 'relative', display: 'inline-block'}}>
                <h2 style={{margin: '0', color: '#333', fontSize: '1.5rem'}}>{pet.name}</h2>
                {onSave && (
                    <Edit2 
                        size={16} 
                        style={{position: 'absolute', right: '-25px', top: '5px', cursor: 'pointer', color: '#888'}}
                        onClick={handleEditClick}
                        title="Επεξεργασία Ονόματος"
                    />
                )}
            </div>
        )}
      </div>

      {/* Δεξιά: Πίνακας Στοιχείων (Read Only) */}
      <div style={{flex: 1}}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <tbody>
                {[
                    { l: 'Microchip', v: pet.microchip },
                    { l: 'Είδος', v: (pet.species==='dog' || pet.species==='Dog')?'Σκύλος':(pet.species==='cat' || pet.species==='Cat')?'Γάτα':pet.species },
                    { l: 'Ράτσα', v: pet.breed },
                    { l: 'Φύλο', v: (pet.gender==='male'?'Αρσενικό':(pet.gender==='female'?'Θηλυκό':pet.gender)) },
                    { l: 'Χρώμα', v: pet.color },
                    { l: 'Ημ. Γέννησης', v: pet.birth_date },
                    { l: 'Ηλικία', v: calculateAge(pet.birth_date) },
                    { l: 'Βάρος', v: pet.weight_kg }
                ].map((row, idx) => (
                    <tr key={idx} style={{borderBottom: '1px solid #f0f0f0'}}>
                        <td style={{padding: '12px 0', fontWeight: '600', color: '#555', width: '140px'}}>{row.l}:</td>
                        <td style={{padding: '12px 0', color: '#333'}}>{row.v || '-'}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default PetInfoCard;