import React, { useState } from 'react';
import { PawPrint, Edit2, Save, X } from 'lucide-react';
import '../styles/InfoCards.css';
import defaultDogImage from '../assets/default_dog.png';
import defaultCatImage from '../assets/default_cat.png';

const OwnerPetInfoCard = ({ pet, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(""); // Κρατάμε μόνο το όνομα για edit

  if (!pet) return null;

  const calculateAge = (birthDate) => {
    if (!birthDate) return '-';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age > 0 ? `${age} ετών` : 'Λιγότερο από 1 έτος';
  };

  const handleEdit = () => {
    setEditedName(pet.name || "");
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onSave) {
        // Στέλνουμε πίσω μόνο το όνομα, κρατώντας τα υπόλοιπα ίδια
        onSave({ ...pet, name: editedName });
        setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const defaultPetImage = (e) => {
    e.target.onerror = null;
    const s = pet.species?.toLowerCase();
    if (s === 'dog' || s === 'σκύλος') {
      e.target.src = defaultDogImage;
    } else {
      e.target.src = defaultCatImage;
    }
  };

  return (
    <div className="info-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* --- Header: Τίτλος και Κουμπιά --- */}
      <div className="card-header-pill" style={{justifyContent: 'space-between', paddingRight: '15px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <PawPrint size={20} color="#e67e22" />
            <span>Στοιχεία Κατοικιδίου</span>
        </div>

        {onSave && (
            !isEditing ? (
                <Edit2 size={18} style={{cursor:'pointer', color:'#555'}} onClick={handleEdit} title="Επεξεργασία Ονόματος"/>
            ) : (
                <div style={{display:'flex', gap:'10px'}}>
                    <Save size={18} style={{cursor:'pointer', color:'green'}} onClick={handleSave} title="Αποθήκευση"/>
                    <X size={18} style={{cursor:'pointer', color:'red'}} onClick={handleCancel} title="Ακύρωση"/>
                </div>
            )
        )}
      </div>

      <div className="card-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
        
        {/* --- Φωτογραφία Πάνω --- */}
        <div style={{ marginBottom: '20px', width: '120px', height: '120px', borderRadius: '50%', overflow: 'hidden', border: '4px solid #fff5ee' }}>
            <img
            src={pet.image || defaultPetImage}
            alt={pet.name}
            onError={defaultPetImage}    
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}      
            />
        </div>

        {/* --- Πίνακας Στοιχείων Κάτω --- */}
        <table className="data-table" style={{ width: '100%' }}>
          <tbody>
            <tr>
                <td className="label">Όνομα</td>
                <td className="value" style={{ fontWeight: 'bold', color: '#333' }}>
                    {/* ΜΟΝΟ ΕΔΩ ΕΠΙΤΡΕΠΟΥΜΕ INPUT */}
                    {isEditing ? (
                        <input 
                            value={editedName} 
                            onChange={(e) => setEditedName(e.target.value)} 
                            style={{width:'100%', padding:'6px', borderRadius: '4px', border: '1px solid #ccc'}}
                        /> 
                    ) : pet.name}
                </td>
            </tr>
            <tr>
                <td className="label">Microchip</td>
                <td className="value">{pet.microchip}</td>
            </tr>
            <tr>
                <td className="label">Είδος</td>
                <td className="value">
                    {(pet.species === 'dog' || pet.species === 'Dog') ? 'Σκύλος' : 
                     (pet.species === 'cat' || pet.species === 'Cat') ? 'Γάτα' : pet.species}
                </td>
            </tr>
            <tr>
                <td className="label">Ράτσα</td>
                <td className="value">{pet.breed}</td>
            </tr>
            <tr>
                <td className="label">Φύλο</td>
                <td className="value">
                    {(pet.gender === 'male' || pet.gender === 'Male') ? 'Αρσενικό' : 
                     (pet.gender === 'female' || pet.gender === 'Female') ? 'Θηλυκό' : pet.gender}
                </td>
            </tr>
            <tr>
                <td className="label">Χρώμα</td>
                <td className="value">{pet.color}</td>
            </tr>
            <tr>
                <td className="label">Ημ/νία Γέννησης</td>
                <td className="value">{pet.birth_date}</td>
            </tr>
            <tr>
                <td className="label">Ηλικία</td>
                <td className="value">{calculateAge(pet.birth_date)}</td>
            </tr>
            <tr>
                <td className="label">Βάρος</td>
                <td className="value">{pet.weight_kg}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerPetInfoCard;