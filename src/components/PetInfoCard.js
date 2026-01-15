import React, { useState } from 'react';
import { PawPrint, ArrowLeft, Edit2, Save, X } from 'lucide-react';
import '../styles/InfoCards.css';
import defaultDogImage from '../assets/default_dog.png';
import defaultCatImage from '../assets/default_cat.png';

const PetInfoCard = ({ pet, onBack, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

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
    // Dropdown logic for defaults
    let safeSpecies = pet.species;
    if (pet.species === 'dog' || pet.species === 'Dog') safeSpecies = 'Σκύλος';
    if (pet.species === 'cat' || pet.species === 'Cat') safeSpecies = 'Γάτα';

    let safeGender = pet.gender;
    if (pet.gender === 'male' || pet.gender === 'Male') safeGender = 'Αρσενικό';
    if (pet.gender === 'female' || pet.gender === 'Female') safeGender = 'Θηλυκό';

    setFormData({
      name: pet.name || '',
      microchip: pet.microchip || '',
      species: safeSpecies || 'Σκύλος',
      breed: pet.breed || '',
      gender: safeGender || 'Αρσενικό',
      color: pet.color || '',
      birth_date: pet.birth_date || '',
      weight_kg: pet.weight_kg || '',
      image: pet.image
    });
    
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onSave) {
        onSave(formData);
        setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({});
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const defaultPetImage = (e) => {
    e.target.onerror = null;
    const currentSpecies = isEditing ? formData.species : pet.species;
    if (currentSpecies === 'Σκύλος' || currentSpecies === 'dog' || currentSpecies === 'Dog') {
      e.target.src = defaultDogImage;
    } else {
      e.target.src = defaultCatImage;
    }
  };

  return (
    <div className="info-card">
      <div className="card-header-pill" style={{justifyContent: 'space-between', paddingRight: '15px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            {onBack && (
              <button 
                onClick={onBack} 
                style={{background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', color:'#555'}}
                title="Επιστροφή"
              >
                <ArrowLeft size={20}/>
              </button>
            )}
            <PawPrint size={20} color="#e67e22" />
            <span style={{ marginLeft: onBack ? '0' : '8px' }}>Στοιχεία Κατοικιδίου</span>
        </div>

        {/* --- ΔΙΟΡΘΩΣΗ: Εμφάνιση Edit ΜΟΝΟ αν υπάρχει το onSave --- */}
        {onSave && (
            !isEditing ? (
                <Edit2 size={18} style={{cursor:'pointer', color:'#555'}} onClick={handleEdit} title="Επεξεργασία"/>
            ) : (
                <div style={{display:'flex', gap:'10px'}}>
                    <Save size={18} style={{cursor:'pointer', color:'green'}} onClick={handleSave} title="Αποθήκευση"/>
                    <X size={18} style={{cursor:'pointer', color:'red'}} onClick={handleCancel} title="Ακύρωση"/>
                </div>
            )
        )}
      </div>

      <div className="card-content">
        <img
          src={pet.image || defaultPetImage}
          className="pet-image-large"
          onError={defaultPetImage}          
        />

        <table className="data-table">
          <tbody>
            <tr>
                <td className="label">Όνομα</td>
                <td className="value">
                    {isEditing ? <input name="name" value={formData.name} onChange={handleChange} style={{width:'100%', padding:'4px'}}/> : pet.name}
                </td>
            </tr>
            <tr>
                <td className="label">Microchip</td>
                <td className="value">
                    {isEditing ? <input name="microchip" value={formData.microchip} onChange={handleChange} style={{width:'100%', padding:'4px'}}/> : pet.microchip}
                </td>
            </tr>
            <tr>
                <td className="label">Είδος Ζώου</td>
                <td className="value">
                    {isEditing ? (
                        <select name="species" value={formData.species} onChange={handleChange} style={{width:'100%', padding:'4px'}}>
                            <option value="Σκύλος">Σκύλος</option>
                            <option value="Γάτα">Γάτα</option>
                        </select>
                    ) : (
                        (pet.species === 'dog' || pet.species === 'Dog') ? 'Σκύλος' : 
                        (pet.species === 'cat' || pet.species === 'Cat') ? 'Γάτα' : pet.species
                    )}
                </td>
            </tr>
            <tr>
                <td className="label">Ράτσα</td>
                <td className="value">
                    {isEditing ? <input name="breed" value={formData.breed} onChange={handleChange} style={{width:'100%', padding:'4px'}}/> : pet.breed}
                </td>
            </tr>
            <tr>
                <td className="label">Φύλο</td>
                <td className="value">
                    {isEditing ? (
                         <select name="gender" value={formData.gender} onChange={handleChange} style={{width:'100%', padding:'4px'}}>
                            <option value="Αρσενικό">Αρσενικό</option>
                            <option value="Θηλυκό">Θηλυκό</option>
                        </select>
                    ) : (
                        (pet.gender === 'male' || pet.gender === 'Male') ? 'Αρσενικό' : 
                        (pet.gender === 'female' || pet.gender === 'Female') ? 'Θηλυκό' : pet.gender
                    )}
                </td>
            </tr>
            <tr>
                <td className="label">Χρώμα</td>
                <td className="value">
                    {isEditing ? <input name="color" value={formData.color} onChange={handleChange} style={{width:'100%', padding:'4px'}}/> : pet.color}
                </td>
            </tr>
            <tr>
                <td className="label">Ημ/νία Γέννησης</td>
                <td className="value">
                    {isEditing ? <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} style={{width:'100%', padding:'4px'}}/> : pet.birth_date}
                </td>
            </tr>
            <tr>
                <td className="label">Ηλικία</td>
                <td className="value">
                    {calculateAge(isEditing ? formData.birth_date : pet.birth_date)}
                </td>
            </tr>
            <tr>
                <td className="label">Βάρος</td>
                <td className="value">
                    {isEditing ? (
                        <select 
                            name="weight_kg" 
                            value={formData.weight_kg} 
                            onChange={handleChange} 
                            style={{width:'100%', padding:'4px'}}
                        >
                            <option value="Μικρό (< 10 κιλά)">Μικρό (&lt; 10 κιλά)</option>
                            <option value="Μεσαίο (10 - 25 κιλά)">Μεσαίο (10 - 25 κιλά)</option>
                            <option value="Μεγάλο (> 25 κιλά)">Μεγάλο (&gt; 25 κιλά)</option>
                        </select>
                    ) : (
                        pet.weight_kg
                    )}
                </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PetInfoCard;