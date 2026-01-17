import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react'; // Import Star icon

import defaultImage from '../assets/default_user.png';

const VetCard = ({ vet, rating }) => { // Λαμβάνει και το rating ως prop
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(null);

  const handleViewProfile = () => {
    navigate(`/owner/my-appointments/find-vet/${vet.id}`);
  };

  const handleBookAppointment = (e) => {
    e.stopPropagation();
    navigate('/owner/my-appointments/book-appointment', { state: { vetId: vet.id } });
  };

  const details = vet.vet_details || {};
  const addressInfo = details.address_info || {};
  
  const title = details.education?.title || "Κτηνίατρος";
  const clinicName = details.clinic_name || "Ιδιώτης Κτηνίατρος";
  const street = addressInfo.street || "";
  const city = addressInfo.city || "";
  const locationDisplay = [street, city].filter(Boolean).join(', ');
  const phone = vet.phone || (details.phones && details.phones.length > 0 ? details.phones[0].number : "");

  const handleImageError = (e) => {
    e.target.onerror = null; 
    e.target.src = defaultImage;
  };

  // Format rating display
  const displayRating = rating && rating > 0 ? rating.toFixed(1) : "-";

  return (
    <div 
      onClick={handleViewProfile}
      style={{
        ...styles.card,
        ...(isHovered ? styles.cardHover : {})
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={styles.topSection}>
        <span style={styles.badge}>{title}</span>
        
        {/* Rating Badge */}
        <div style={styles.ratingBadge}>
            <Star size={12} fill="#fbbf24" color="#fbbf24" style={{marginRight:'3px'}}/>
            <span style={{fontWeight:'700', fontSize:'0.85rem'}}>{displayRating}</span>
        </div>

        <div style={styles.imageContainer}>
          <img 
            src={vet.avatar || defaultImage} 
            alt={`${vet.name} ${vet.surname}`} 
            style={styles.image} 
            onError={handleImageError} 
          />
        </div>
      </div>

      <div style={styles.content}>
        <h3 style={styles.name}>Δρ. {vet.name} {vet.surname}</h3>
        
        <div style={styles.infoList}>
          <div style={styles.infoItem}>
            <div style={styles.iconBox}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-2-9h2m-2-4h2m-6 4h2m-2-4h2"/></svg>
            </div>
            <span style={styles.infoText}>{clinicName}</span>
          </div>

          {locationDisplay && (
            <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </div>
              <span style={styles.infoText}>{locationDisplay}</span>
            </div>
          )}

          {phone && (
            <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              </div>
              <span style={styles.infoText}>{phone}</span>
            </div>
          )}
        </div>
      </div>

      <div style={styles.actions}>
        <button 
          onClick={(e) => { e.stopPropagation(); handleViewProfile(); }}
          style={{...styles.btn, ...styles.btnOutline, ...(btnHovered === 'view' ? styles.btnOutlineHover : {})}}
          onMouseEnter={() => setBtnHovered('view')}
          onMouseLeave={() => setBtnHovered(null)}
        >
          Προβολή
        </button>
        <button 
          onClick={handleBookAppointment}
          style={{...styles.btn, ...styles.btnPrimary, ...(btnHovered === 'book' ? styles.btnPrimaryHover : {})}}
          onMouseEnter={() => setBtnHovered('book')}
          onMouseLeave={() => setBtnHovered(null)}
        >
          Επίσκεψη
        </button>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)',
    border: '1px solid #f0f2f5',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    height: '100%',
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  cardHover: {
    transform: 'translateY(-5px)',
    boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)',
  },
  topSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '15px',
    position: 'relative',
    width: '100%',
  },
  imageContainer: {
    width: '100px',
    height: '100px',
    marginBottom: '10px',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: '24px',
    objectFit: 'cover',
    boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
    backgroundColor: '#f0f2f5',
  },
  badge: {
    position: 'absolute',
    top: '0',
    left: '0',
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
    fontSize: '0.7rem',
    fontWeight: '700',
    padding: '4px 8px',
    borderRadius: '20px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    zIndex: 2,
  },
  ratingBadge: {
    position: 'absolute',
    top: '0',
    right: '0',
    backgroundColor: '#fffbeb',
    color: '#b45309',
    padding: '4px 8px',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #fcd34d',
    zIndex: 2,
  },
  content: {
    textAlign: 'center',
    marginBottom: '20px',
    flex: 1,
  },
  name: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#1e293b',
    margin: '0 0 15px 0',
    lineHeight: '1.3',
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    padding: '12px',
    borderRadius: '12px',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
  },
  iconBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    color: '#64748b',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  },
  infoText: {
    fontSize: '0.9rem',
    color: '#475569',
    fontWeight: '500',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '100%',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    marginTop: 'auto',
  },
  btn: {
    flex: 1,
    padding: '12px 0',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    border: '1px solid #cbd5e1',
    color: '#475569',
  },
  btnOutlineHover: {
    borderColor: '#94a3b8',
    backgroundColor: '#f1f5f9',
    color: '#1e293b',
  },
  btnPrimary: {
    backgroundColor: '#0ea5e9',
    color: '#ffffff',
  },
  btnPrimaryHover: {
    backgroundColor: '#0284c7',
    transform: 'translateY(-1px)',
  }
};

export default VetCard;