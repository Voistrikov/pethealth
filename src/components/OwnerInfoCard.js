import React from 'react';
import { User } from 'lucide-react';
import '../styles/VetCards.css';
import defaultUserImage from '../assets/default_user.png';

const OwnerInfoCard = ({ owner }) => {
  if (!owner) return null;

  return (
    <div className="info-card">
      <div className="card-header-pill">
        <User size={20} color="#e67e22" />
        <span>Στοιχεία Ιδιοκτήτη</span>
      </div>

      <div className="card-content">
        <img
          // Χρησιμοποιούμε το avatar ή ένα default αν είναι null το πεδίο
          src={owner.avatar || defaultUserImage}
          alt={owner.full_name}
          className="owner-image-large"
        />

        <table className="data-table">
          <tbody>
            <tr><td className="label">ΑΦΜ</td><td className="value">{owner.owner_details?.afm || '-'}</td></tr>
            <tr><td className="label">Ονοματεπώνυμο</td><td className="value">{owner.full_name}</td></tr>
            <tr><td className="label">Διεύθυνση</td><td className="value">{owner.address}</td></tr>
            <tr><td className="label">Τηλέφωνο</td><td className="value">{owner.phone}</td></tr>
            <tr><td className="label">Email</td><td className="value">{owner.email}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerInfoCard;