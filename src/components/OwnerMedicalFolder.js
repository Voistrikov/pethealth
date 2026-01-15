import React, { useState, useEffect } from 'react';
import { FileText, PawPrint, Calendar } from 'lucide-react';
import PetInfoCard from './OwnerPetInfoCard'; // Βεβαιώσου για το path

// Χρησιμοποιούμε το CSS του Vet για να είναι ίδιο το στυλ
import '../styles/VetMedicalFolder.css'; 

// Απλός Πίνακας Read-Only
const SimpleReadOnlyTable = ({ columns, data }) => (
  <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
    <table className="medical-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
          {columns.map((col, idx) => (
            <th key={idx} style={{ padding: '12px', textAlign: 'left', color: '#555', fontSize: '0.9rem' }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 ? (
          data.map((row, rIdx) => (
            <tr key={rIdx} style={{ borderBottom: '1px solid #f0f0f0' }}>
              {columns.map((col, cIdx) => (
                <td key={cIdx} style={{ padding: '12px', color: '#333', fontSize: '0.9rem' }}>
                  {row[col.key] || '-'}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} style={{ padding: '20px', textAlign: 'center', color: '#999', fontStyle: 'italic' }}>
              Δεν υπάρχουν καταχωρήσεις.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

// Προσθήκη του prop defaultTab με προεπιλογή 'info'
const OwnerMedicalFolder = ({ selectedPet, owner, onSavePet, defaultTab = 'info' }) => {
  // Αρχικοποίηση του state με το defaultTab
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Σημαντικό: Αν αλλάξει το defaultTab (π.χ. αν ο χρήστης ξαναπατήσει το κουμπί), να ενημερωθεί το tab
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);
  
  if (!selectedPet) return null;

  const history = selectedPet.medical_history || {};
  
  // --- Ενοποιημένο Ιστορικό για το Screen View ---
  const getAllVisits = () => {
    const visits = [];
    if (history.vaccines) history.vaccines.forEach(v => visits.push({ date: v.date, reason: `Εμβολιασμός: ${v.product}`, vet: v.vet }));
    if (history.surgeries) history.surgeries.forEach(s => visits.push({ date: s.date, reason: `Επέμβαση: ${s.type}`, vet: s.vet }));
    if (history.exams) history.exams.forEach(e => visits.push({ date: e.date, reason: `Εξέταση: ${e.reason}`, vet: e.vet }));
    return visits.sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const allVisits = getAllVisits();

  // --- Styles για Screen View ---
  const styles = {
    container: { background: 'white', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', overflow: 'hidden', minHeight: '600px', border: '1px solid #eee' },
    tabsHeader: { display: 'flex', borderBottom: '1px solid #eee', padding: '0 20px', background: '#fff', gap: '10px', paddingTop: '20px' },
    tabBtn: (isActive) => ({
      display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', cursor: 'pointer',
      fontSize: '0.95rem', fontWeight: '600', border: 'none', outline: 'none',
      background: isActive ? '#fff7ed' : 'transparent', color: isActive ? '#c2410c' : '#6b7280',
      borderBottom: isActive ? '3px solid #c2410c' : '3px solid transparent', borderRadius: '8px 8px 0 0',
      transition: 'all 0.2s', marginBottom: '-1px'
    }),
    contentArea: { padding: '40px' },
    sectionHeader: { color: '#00695c', fontSize: '1.1rem', marginBottom: '10px', marginTop: '30px', fontWeight: 'bold' }
  };

  return (
    <div id="printable-content"> {/* ID για το print context */}
      
      {/* ==========================
          1. SCREEN VIEW (TABS)
         ========================== */}
      <div className="screen-view" style={styles.container}>
        <div style={styles.tabsHeader}>
          <button style={styles.tabBtn(activeTab === 'info')} onClick={() => setActiveTab('info')}>
            <PawPrint size={18} /> Βασικά Στοιχεία
          </button>
          <button style={styles.tabBtn(activeTab === 'health')} onClick={() => setActiveTab('health')}>
            <FileText size={18} /> Βιβλιάριο Υγείας
          </button>
          <button style={styles.tabBtn(activeTab === 'history')} onClick={() => setActiveTab('history')}>
            <Calendar size={18} /> Ιστορικό Επισκέψεων
          </button>
        </div>

        <div style={styles.contentArea}>
          {activeTab === 'info' && (
            <div className="animate-fade-in">
               <PetInfoCard pet={selectedPet} onSave={onSavePet} />
            </div>
          )}

          {activeTab === 'health' && (
            <div className="animate-fade-in">
              <h3 style={{...styles.sectionHeader, marginTop: 0}}>Πρόγραμμα Εμβολιασμών</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Σκεύασμα', key: 'product' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επόμενη Δόση', key: 'next' }]}
                  data={history.vaccines || []}
              />
              <h3 style={styles.sectionHeader}>Διαγνωστικές Εξετάσεις</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Εξέταση', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επανάληψη', key: 'next' }]}
                  data={history.exams || []}
              />
              <h3 style={styles.sectionHeader}>Χειρουργικές Επεμβάσεις</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Επέμβαση', key: 'type' }, { label: 'Κτηνίατρος', key: 'vet' }]}
                  data={history.surgeries || []}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-in">
              <h3 style={{marginTop: 0, marginBottom: '20px', color: '#333'}}>Αναλυτικό Ιστορικό Επισκέψεων</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Λόγος Επίσκεψης', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }]}
                  data={allVisits}
              />
            </div>
          )}
        </div>
      </div>

      {/* ==========================
          2. PRINT VIEW (HIDDEN ON SCREEN)
          Χρησιμοποιεί τις κλάσεις του VetMedicalFolder.css
         ========================== */}
      <div className="print-view">
         {/* Print Header */}
         <div className="print-only-header">
            <h1>PetHealth - Ιατρικός Φάκελος</h1>
            <h3>{selectedPet.name} - {selectedPet.microchip}</h3>
         </div>

         {/* Pet Info Section (Σε Grid όπως του κτηνιάτρου) */}
         <div className="print-info-grid" style={{marginBottom: '30px', border: '1px solid #ddd', padding: '15px', borderRadius: '8px'}}>
            <div style={{display: 'flex', gap: '20px'}}>
                {/* Εικόνα */}
                <div style={{width: '100px', height: '100px'}}>
                     <img src={selectedPet.image} alt="Pet" style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px'}} />
                </div>
                {/* Στοιχεία */}
                <div style={{flex: 1}}>
                    <table style={{width: '100%'}}>
                        <tbody>
                            <tr><td><strong>Όνομα:</strong> {selectedPet.name}</td><td><strong>Είδος:</strong> {selectedPet.species}</td></tr>
                            <tr><td><strong>Φύλο:</strong> {selectedPet.gender}</td><td><strong>Ράτσα:</strong> {selectedPet.breed}</td></tr>
                            <tr><td><strong>Χρώμα:</strong> {selectedPet.color}</td><td><strong>Γέννηση:</strong> {selectedPet.birth_date}</td></tr>
                            <tr><td colSpan="2"><strong>Microchip:</strong> {selectedPet.microchip}</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
         </div>

         {/* Tables - Εμφανίζονται όλα μαζί κάθετα */}
         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px'}}>Εμβολιασμοί</h3>
         <SimpleReadOnlyTable 
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Σκεύασμα', key: 'product' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επόμενη Δόση', key: 'next' }]}
            data={history.vaccines || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px'}}>Χειρουργικές Επεμβάσεις</h3>
         <SimpleReadOnlyTable 
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Επέμβαση', key: 'type' }, { label: 'Κτηνίατρος', key: 'vet' }]}
            data={history.surgeries || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px'}}>Διαγνωστικές Εξετάσεις</h3>
         <SimpleReadOnlyTable 
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Εξέταση', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επανάληψη', key: 'next' }]}
            data={history.exams || []}
         />
      </div>

    </div>
  );
};

export default OwnerMedicalFolder;