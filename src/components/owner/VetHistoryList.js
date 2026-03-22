import React, { useState, useEffect } from 'react';
import { MapPin, CheckCircle } from 'lucide-react';

import defaultUser from '../../assets/default_user.png';

const VetHistoryList = ({ user, allVets, onSelect, selectedVetId }) => {
  const [historyVets, setHistoryVets] = useState([]);

  useEffect(() => {
    if (user && user.owner_details && user.owner_details.pets && allVets.length > 0) {
      const historyVetNames = new Set();

      // 1. Συλλογή ονομάτων από το ιστορικό (Vaccines, Exams, Surgeries)
      user.owner_details.pets.forEach(pet => {
        const history = pet.medical_history || {};
        
        if (history.vaccines) history.vaccines.forEach(v => { if (v.vet) historyVetNames.add(v.vet); });
        if (history.exams) history.exams.forEach(e => { if (e.vet) historyVetNames.add(e.vet); });
        if (history.surgeries) history.surgeries.forEach(s => { if (s.vet) historyVetNames.add(s.vet); });
      });

      // 2. Φιλτράρισμα: Ποιοι από τους allVets υπάρχουν στα ονόματα που μαζέψαμε;
      const found = allVets.filter(doc => {
        const docName = doc.name ? doc.name.toLowerCase().trim() : "";
        const docSurname = doc.surname ? doc.surname.toLowerCase().trim() : "";

        // Έλεγχος: Το string στο ιστορικό περιέχει ΚΑΙ το όνομα ΚΑΙ το επίθετο;
        return Array.from(historyVetNames).some(historyName => {
          const hNameLower = historyName.toLowerCase();
          return hNameLower.includes(docName) && hNameLower.includes(docSurname);
        });
      });

      setHistoryVets(found);
    }
  }, [user, allVets]);

  if (historyVets.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p>Δεν βρέθηκαν επισκέψεις σε κτηνιάτρους στο ιστορικό σας.</p>
      </div>
    );
  }

  return (
    <div style={styles.grid}>
      {historyVets.map(vet => (
        <div 
          key={vet.id} 
          onClick={() => onSelect(vet)}
          style={{
            ...styles.card,
            borderColor: selectedVetId === vet.id ? '#27AE60' : '#eee',
            backgroundColor: selectedVetId === vet.id ? '#f0fdf4' : 'white',
            boxShadow: selectedVetId === vet.id ? '0 4px 12px rgba(39, 174, 96, 0.2)' : '0 2px 5px rgba(0,0,0,0.05)'
          }}
        >
          <img 
            src={vet.avatar || defaultUser} 
            alt="vet" 
            style={styles.vetAvatar} 
            onError={(e)=>{e.target.onerror=null; e.target.src=defaultUser}}
          />
          <div style={{flex:1}}>
            <div style={styles.cardTitle}>Δρ. {vet.name} {vet.surname}</div>
            <div style={styles.cardSubtitle}>{vet.vet_details?.clinic_name || "Ιδιωτικό Ιατρείο"}</div>
            <div style={styles.cardMeta}>
              <MapPin size={12}/> {vet.vet_details?.address_info?.city || "Αθήνα"}
            </div>
          </div>
          {selectedVetId === vet.id && <CheckCircle size={24} color="#27AE60" />}
        </div>
      ))}
    </div>
  );
};

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' },
  card: { display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '12px', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s' },
  vetAvatar: { width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border:'2px solid #fff', boxShadow:'0 2px 5px rgba(0,0,0,0.1)' },
  cardTitle: { fontWeight:'700', color:'#333', fontSize:'1.05rem' },
  cardSubtitle: { fontSize:'0.9rem', color:'#666' },
  cardMeta: { fontSize:'0.85rem', color:'#888', display:'flex', alignItems:'center', gap:'4px', marginTop:'4px' },
  emptyState: { padding:'20px', textAlign:'center', color:'#888', fontStyle:'italic', border:'1px dashed #ccc', borderRadius:'8px' }
};

export default VetHistoryList;