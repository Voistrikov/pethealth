import React from 'react';
import moment from 'moment';
import 'moment/locale/el';
import { X, Calendar, Clock, User, Info } from 'lucide-react';

const AppointmentQuickView = ({ appointment, onClose, onCancel, onReschedule, onDetails }) => {
  if (!appointment) return null;

  const dateStr = moment(appointment.start).format('ddd, MMM DD');
  const timeStr = `${moment(appointment.start).format('h:mm a')} - ${moment(appointment.end).format('h:mm a')}`;

  // Mapping visit types to Greek
  const typeMap = {
      'vaccine': 'Εμβολιασμός',
      'exam': 'Διαγνωστική Εξέταση',
      'surgery': 'Επέμβαση'
  };
  
  const visitLabel = typeMap[appointment.type || appointment.visitType] || 'Επίσκεψη';
  const ownerName = appointment.ownerSurname || '-'; // Fallback από το screenshot
  const petName = appointment.petName || '-'; 

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.card} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={styles.header}>
            <span style={styles.dateTime}>{dateStr} &nbsp; {timeStr}</span>
            <button onClick={onClose} style={styles.closeBtn}><X size={16}/></button>
        </div>

        {/* Content */}
        <div style={styles.content}>
            <h3 style={styles.status}>Επιβεβαιωμένο</h3>
            <div style={styles.typeRow}>
                <strong>{visitLabel}</strong>
            </div>
            
            <div style={styles.infoRow}>
                <div>{ownerName}</div>
                <div>{petName}</div>
            </div>

            <div style={styles.moreLinkContainer}>
                <button onClick={() => onDetails(appointment)} style={styles.moreLink}>
                    Περισσότερα
                </button>
            </div>
        </div>

        {/* Actions */}
        <div style={styles.actions}>
            <button onClick={() => onReschedule(appointment)} style={styles.rescheduleBtn}>
                Επαναπρογραμματισμός
            </button>
            <button onClick={() => onCancel(appointment.id)} style={styles.cancelBtn}>
                Ακύρωση Ραντεβού
            </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.2)', zIndex: 100,
    display: 'flex', justifyContent: 'center', alignItems: 'center'
  },
  card: {
    backgroundColor: '#f0f9f9', // Απαλό mint χρώμα όπως στο screenshot
    borderRadius: '12px',
    width: '320px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
    overflow: 'hidden',
    border: '1px solid #d1e7e7',
    fontFamily: "'Segoe UI', sans-serif"
  },
  header: {
    padding: '12px 16px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderBottom: '1px solid #e0f2f2',
    color: '#555',
    fontSize: '0.9rem'
  },
  dateTime: { fontWeight: '500' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#888' },
  
  content: { padding: '16px 20px', color: '#374151' },
  status: { margin: '0 0 8px 0', color: '#374151', fontSize: '1.1rem', fontWeight: '700' },
  typeRow: { marginBottom: '8px', color: '#4b5563', fontSize: '1rem' },
  infoRow: { marginBottom: '15px', color: '#4b5563' },
  
  moreLinkContainer: { display: 'flex', justifyContent: 'flex-end' },
  moreLink: { background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' },

  actions: { padding: '0 16px 16px 16px', display: 'flex', flexDirection: 'column', gap: '8px' },
  
  rescheduleBtn: {
      backgroundColor: '#2d8a66', // Σκούρο πράσινο
      color: 'white', border: 'none', borderRadius: '20px', padding: '10px',
      fontWeight: '600', cursor: 'pointer', width: '100%', fontSize: '0.95rem'
  },
  cancelBtn: {
      backgroundColor: '#c57e72', // Κεραμιδί/Κόκκινο
      color: 'white', border: 'none', borderRadius: '20px', padding: '10px',
      fontWeight: '600', cursor: 'pointer', width: '100%', fontSize: '0.95rem'
  }
};

export default AppointmentQuickView;