import React, { useState } from 'react';
import { PawPrint, ArrowLeft, Edit2, Save, X } from 'lucide-react';
import '../styles/InfoCards.css';
import defaultDogImage from '../assets/default_dog.png';
import defaultCatImage from '../assets/default_cat.png';

const PetInfoCard = ({ pet, onBack, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  if (!pet) return null;

  const calculateAge = (birthDate) => {
    if (!birthDate) return '-';
    const birth = new Date(birthDate);
    if (isNaN(birth.getTime())) return '-';
    
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    
    // Αν υπάρχει πλήρης ημερομηνία, κάνουμε ακριβή υπολογισμό
    if (birthDate.length > 4 && (m < 0 || (m === 0 && today.getDate() < birth.getDate()))) {
      age--;
    }
    return age > 0 ? `${age} ετών` : 'Λιγότερο από 1 έτος';
  };

  const handleEdit = () => {
    let safeSpecies = pet.species;
    if (pet.species === 'dog' || pet.species === 'Dog') safeSpecies = 'Σκύλος';
    if (pet.species === 'cat' || pet.species === 'Cat') safeSpecies = 'Γάτα';

    let safeGender = pet.gender;
    if (pet.gender === 'male' || pet.gender === 'Male') safeGender = 'Αρσενικό';
    if (pet.gender === 'female' || pet.gender === 'Female') safeGender = 'Θηλυκό';

    const dateParts = (pet.birth_date || '').split('-');
    
    setFormData({
      name: pet.name || '',
      microchip: pet.microchip || '',
      species: safeSpecies || 'Σκύλος',
      breed: pet.breed || '',
      gender: safeGender || 'Αρσενικό',
      color: pet.color || '',
      weight_kg: pet.weight_kg || 'Μικρό (< 10 κιλά)',
      image: pet.image,
      birth_year: dateParts[0] || '',
      birth_month: dateParts[1] || '',
      birth_day: dateParts[2] || ''
    });
    
    setErrors({});
    setIsEditing(true);
  };

  const validate = () => {
    const newErrors = {};
    const requiredFields = ['name', 'microchip', 'breed', 'color']; 
    
    // 1. Έλεγχος Κενών
    requiredFields.forEach(field => {
        if (!formData[field] || formData[field].toString().trim() === '') {
            newErrors[field] = 'Το πεδίο είναι υποχρεωτικό';
        }
    });

    // 2. Έλεγχος Έτους (Υποχρεωτικό)
    if (!formData.birth_year || formData.birth_year.toString().trim() === '') {
        newErrors.birth_year = 'Το έτος είναι υποχρεωτικό';
    } else {
        const year = parseInt(formData.birth_year);
        const currentYear = new Date().getFullYear();
        if (year > currentYear) newErrors.birth_year = 'Μελλοντικό έτος';
        else if (year < currentYear - 50) newErrors.birth_year = 'Πολύ παλαιό έτος';
        else if (year < 1900 || formData.birth_year.length !== 4) newErrors.birth_year = 'Μη έγκυρο έτος';
    }

    // 3. Έλεγχος Μήνα (Αν συμπληρωθεί: 1-12)
    if (formData.birth_month) {
        const m = parseInt(formData.birth_month);
        if (m < 1 || m > 12) {
            newErrors.birth_month = 'Μη έγκυρος μήνας (1-12)';
        }
    }

    // 4. Έλεγχος Ημέρας (Αν συμπληρωθεί: 1-31)
    if (formData.birth_day) {
        const d = parseInt(formData.birth_day);
        if (d < 1 || d > 31) {
            newErrors.birth_day = 'Μη έγκυρη ημέρα (1-31)';
        }
    }

    // 5. Έλεγχος Υπαρκτής Ημερομηνίας (π.χ. όχι 30 Φεβρουαρίου)
    // Γίνεται μόνο αν έχουν συμπληρωθεί και τα τρία μέρη
    if (!newErrors.birth_year && !newErrors.birth_month && !newErrors.birth_day &&
        formData.birth_year && formData.birth_month && formData.birth_day) {
            
        const y = parseInt(formData.birth_year);
        const m = parseInt(formData.birth_month);
        const d = parseInt(formData.birth_day);
        
        // Δημιουργία ημερομηνίας (Προσοχή: ο μήνας στη JS είναι 0-11)
        const dateCheck = new Date(y, m - 1, d);
        
        // Αν η JS αλλάξει το μήνα (π.χ. 31 Φεβ -> 3 Μαρ), τότε η ημερομηνία ήταν λάθος
        if (dateCheck.getFullYear() !== y || dateCheck.getMonth() !== m - 1 || dateCheck.getDate() !== d) {
            newErrors.birth_day = 'Άκυρη ημερομηνία';
        }
    }

    // 6. Έλεγχος Microchip (15 ψηφία)
    if (formData.microchip && !/^\d{15}$/.test(formData.microchip)) {
        newErrors.microchip = '15 ψηφία';
    }

    // 7. Έλεγχος Ονόματος (Όχι παύλες)
    if (formData.name && formData.name.includes('-')) {
        newErrors.name = 'Χωρίς παύλες';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
        if (onSave) {
            let finalDate = formData.birth_year;
            
            if (formData.birth_month) {
                const m = formData.birth_month.toString().padStart(2, '0');
                finalDate += `-${m}`;
                
                if (formData.birth_day) {
                    const d = formData.birth_day.toString().padStart(2, '0');
                    finalDate += `-${d}`;
                }
            }

            const dataToSave = { ...formData, birth_date: finalDate };
            delete dataToSave.birth_day;
            delete dataToSave.birth_month;
            delete dataToSave.birth_year;

            onSave(dataToSave);
            setIsEditing(false);
        }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({});
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'microchip') {
        if (!/^\d*$/.test(value)) return;
        if (value.length > 15) return;
    }

    if (['birth_day', 'birth_month', 'birth_year'].includes(name)) {
        if (!/^\d*$/.test(value)) return;
        if (name === 'birth_day' && value.length > 2) return;
        if (name === 'birth_month' && value.length > 2) return;
        if (name === 'birth_year' && value.length > 4) return;
    }

    setFormData({ ...formData, [name]: value });
    
    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const renderError = (fieldName) => {
    if (errors[fieldName]) {
      return (
        <div style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '4px' }}>
          {errors[fieldName]}
        </div>
      );
    }
    return null;
  };

  const getInputStyle = (fieldName) => ({
    width: '100%',
    padding: '4px',
    border: errors[fieldName] ? '1px solid #dc2626' : '1px solid #ccc',
    backgroundColor: errors[fieldName] ? '#fce4e4' : 'white'
  });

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
                <td className="label">Όνομα *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="name" value={formData.name} onChange={handleChange} style={getInputStyle('name')}/>
                            {renderError('name')}
                        </>
                    ) : pet.name}
                </td>
            </tr>
            <tr>
                <td className="label">Microchip *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input 
                                name="microchip" 
                                value={formData.microchip} 
                                onChange={handleChange} 
                                style={getInputStyle('microchip')}
                                placeholder="15 ψηφία"
                            />
                            {renderError('microchip')}
                        </>
                    ) : pet.microchip}
                </td>
            </tr>
            <tr>
                <td className="label">Είδος Ζώου</td>
                <td className="value">
                    {isEditing ? (
                        <select name="species" value={formData.species} onChange={handleChange} style={{width:'100%', padding:'4px', border: '1px solid #ccc'}}>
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
                <td className="label">Ράτσα *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="breed" value={formData.breed} onChange={handleChange} style={getInputStyle('breed')}/>
                            {renderError('breed')}
                        </>
                    ) : pet.breed}
                </td>
            </tr>
            <tr>
                <td className="label">Φύλο</td>
                <td className="value">
                    {isEditing ? (
                         <select name="gender" value={formData.gender} onChange={handleChange} style={{width:'100%', padding:'4px', border: '1px solid #ccc'}}>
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
                <td className="label">Χρώμα *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="color" value={formData.color} onChange={handleChange} style={getInputStyle('color')}/>
                            {renderError('color')}
                        </>
                    ) : pet.color}
                </td>
            </tr>
            <tr>
                <td className="label">Ημ/νία Γέννησης</td>
                <td className="value">
                    {isEditing ? (
                        <div style={{display:'flex', flexDirection:'column', width:'100%'}}>
                            <div style={{display:'flex', gap:'5px'}}>
                                <input 
                                    name="birth_day" 
                                    value={formData.birth_day} 
                                    onChange={handleChange} 
                                    placeholder="ΗΗ"
                                    style={{...getInputStyle('birth_day'), width: '50px', textAlign: 'center'}}
                                />
                                <input 
                                    name="birth_month" 
                                    value={formData.birth_month} 
                                    onChange={handleChange} 
                                    placeholder="MM"
                                    style={{...getInputStyle('birth_month'), width: '50px', textAlign: 'center'}}
                                />
                                <input 
                                    name="birth_year" 
                                    value={formData.birth_year} 
                                    onChange={handleChange} 
                                    placeholder="ΕΕΕΕ *"
                                    style={{...getInputStyle('birth_year'), flex: 1}}
                                />
                            </div>
                            {/* Εμφάνιση λαθών για κάθε πεδίο αν υπάρχουν */}
                            {renderError('birth_day')}
                            {renderError('birth_month')}
                            {renderError('birth_year')}
                        </div>
                    ) : pet.birth_date}
                </td>
            </tr>
            <tr>
                <td className="label">Ηλικία</td>
                <td className="value">
                    {calculateAge(isEditing ? (formData.birth_year ? `${formData.birth_year}-${formData.birth_month || '01'}-${formData.birth_day || '01'}` : '') : pet.birth_date)}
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
                            style={{width:'100%', padding:'4px', border: '1px solid #ccc'}}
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