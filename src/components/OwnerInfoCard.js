import React, { useState } from 'react';
import { User, Edit2, Save, X } from 'lucide-react';
import '../styles/InfoCards.css';
import defaultUserImage from '../assets/default_user.png';

const OwnerInfoCard = ({ owner, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  if (!owner) return null;

  const handleEdit = () => {
    setFormData({
      name: owner.name,
      surname: owner.surname,
      address: owner.address,
      phone: owner.phone,
      email: owner.email,
      afm: owner.afm || owner.owner_details?.afm || '',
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

  return (
    <div className="info-card">
      <div className="card-header-pill" style={{justifyContent: 'space-between', paddingRight: '15px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <User size={20} color="#e67e22" />
            <span>Στοιχεία Ιδιοκτήτη</span>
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
          src={owner.avatar || defaultUserImage}
          alt={owner.name}
          className="owner-image-large"
        />

        <table className="data-table">
          <tbody>
            <tr>
                <td className="label">ΑΦΜ</td>
                <td className="value">
                    {isEditing ? <input name="afm" value={formData.afm} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : (owner.afm || owner.owner_details?.afm || '-')}
                </td>
            </tr>
            <tr>
                <td className="label">Όνομα</td>
                <td className="value">
                    {isEditing ? <input name="name" value={formData.name} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : owner.name}
                </td>
            </tr>
            <tr>
                <td className="label">Επώνυμο</td>
                <td className="value">
                    {isEditing ? <input name="surname" value={formData.surname} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : owner.surname}
                </td>
            </tr>
            <tr>
                <td className="label">Διεύθυνση</td>
                <td className="value">
                    {isEditing ? <input name="address" value={formData.address} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : owner.address}
                </td>
            </tr>
            <tr>
                <td className="label">Τηλέφωνο</td>
                <td className="value">
                    {isEditing ? <input name="phone" value={formData.phone} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : owner.phone}
                </td>
            </tr>
            <tr>
                <td className="label">Email</td>
                <td className="value">
                    {isEditing ? <input name="email" value={formData.email} onChange={handleChange} style={{width: '100%', padding: '4px'}}/> : owner.email}
                </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerInfoCard;