import React, { useState } from 'react';
import { User, Edit2, Save, X } from 'lucide-react';
import '../styles/InfoCards.css';
import defaultUserImage from '../assets/default_user.png';

const OwnerInfoCard = ({ owner, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  if (!owner) return null;

  const handleEdit = () => {
    setFormData({
      name: owner.name || '',
      surname: owner.surname || '',
      address: owner.address || '',
      phone: owner.phone || '',
      email: owner.email || '',
      afm: owner.afm || owner.owner_details?.afm || '',
    });
    setErrors({});
    setIsEditing(true);
  };

  const validate = () => {
    const newErrors = {};
    const requiredFields = ['afm', 'name', 'surname', 'address', 'phone'];
    
    // 1. Έλεγχος Κενών Πεδίων
    requiredFields.forEach(field => {
        if (!formData[field] || formData[field].toString().trim() === '') {
            newErrors[field] = 'Το πεδίο είναι υποχρεωτικό';
        }
    });

    // 2. Έλεγχος ΑΦΜ (Ακριβώς 9 ψηφία)
    if (formData.afm && !/^\d{9}$/.test(formData.afm)) {
        newErrors.afm = 'Το ΑΦΜ πρέπει να αποτελείται από 9 ψηφία';
    }

    // 3. Έλεγχος Τηλεφώνου (10 ψηφία + Έναρξη με 2 ή 69)
    if (formData.phone) {
        if (!/^\d{10}$/.test(formData.phone)) {
             newErrors.phone = 'Το τηλέφωνο πρέπει να είναι 10 ψηφία';
        } else {
             if (!formData.phone.startsWith('2') && !formData.phone.startsWith('69')) {
                 newErrors.phone = 'Μη έγκυρο τηλέφωνο (πρέπει να ξεκινά με 2 ή 69)';
             }
        }
    }

    // 4. Έλεγχος Email (Μορφή email)
    // Regex: χαρακτήρες@χαρακτήρες.χαρακτήρες
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Μη έγκυρη μορφή email';
    }

    // 5. Έλεγχος Ονόματος/Επωνύμου (Όχι παύλες, Όχι αριθμοί)
    if (formData.name) {
        if (formData.name.includes('-')) newErrors.name = 'Δεν επιτρέπεται η παύλα (-)';
        else if (/\d/.test(formData.name)) newErrors.name = 'Δεν επιτρέπονται αριθμοί';
    }
    
    if (formData.surname) {
        if (formData.surname.includes('-')) newErrors.surname = 'Δεν επιτρέπεται η παύλα (-)';
        else if (/\d/.test(formData.surname)) newErrors.surname = 'Δεν επιτρέπονται αριθμοί';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
        if (onSave) {
            onSave(formData); 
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

    // ΑΦΜ: Μόνο αριθμοί, max 9
    if (name === 'afm') {
        if (!/^\d*$/.test(value)) return;
        if (value.length > 9) return;
    }
    // Τηλέφωνο: Μόνο αριθμοί, max 10
    if (name === 'phone') {
        if (!/^\d*$/.test(value)) return;
        if (value.length > 10) return;
    }

    setFormData({ ...formData, [name]: value });
    
    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const getInputStyle = (fieldName) => ({
    width: '100%',
    padding: '4px',
    border: errors[fieldName] ? '1px solid #dc2626' : '1px solid #ccc',
    backgroundColor: errors[fieldName] ? '#fce4e4' : 'white'
  });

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

  return (
    <div className="info-card">
      <div className="card-header-pill" style={{justifyContent: 'space-between', paddingRight: '15px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <User size={20} color="#e67e22" />
            <span>Στοιχεία Ιδιοκτήτη</span>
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
          src={owner.avatar || defaultUserImage}
          alt={owner.name}
          className="owner-image-large"
        />

        <table className="data-table">
          <tbody>
            <tr>
                <td className="label">ΑΦΜ *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input 
                                name="afm" 
                                value={formData.afm} 
                                onChange={handleChange} 
                                style={getInputStyle('afm')}
                                placeholder="9 ψηφία"
                            />
                            {renderError('afm')}
                        </>
                    ) : (owner.afm || owner.owner_details?.afm || '-')}
                </td>
            </tr>
            <tr>
                <td className="label">Όνομα *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="name" value={formData.name} onChange={handleChange} style={getInputStyle('name')}/>
                            {renderError('name')}
                        </>
                    ) : owner.name}
                </td>
            </tr>
            <tr>
                <td className="label">Επώνυμο *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="surname" value={formData.surname} onChange={handleChange} style={getInputStyle('surname')}/>
                            {renderError('surname')}
                        </>
                    ) : owner.surname}
                </td>
            </tr>
            <tr>
                <td className="label">Διεύθυνση *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="address" value={formData.address} onChange={handleChange} style={getInputStyle('address')}/>
                            {renderError('address')}
                        </>
                    ) : owner.address}
                </td>
            </tr>
            <tr>
                <td className="label">Τηλέφωνο *</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input 
                                name="phone" 
                                value={formData.phone} 
                                onChange={handleChange} 
                                style={getInputStyle('phone')} 
                                placeholder="10 ψηφία (2... ή 69...)"
                            />
                            {renderError('phone')}
                        </>
                    ) : owner.phone}
                </td>
            </tr>
            <tr>
                <td className="label">Email</td>
                <td className="value">
                    {isEditing ? (
                        <>
                            <input name="email" value={formData.email} onChange={handleChange} style={getInputStyle('email')}/>
                            {renderError('email')}
                        </>
                    ) : owner.email}
                </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerInfoCard;