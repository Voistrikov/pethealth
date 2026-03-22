import React, { useState, useEffect, useMemo } from 'react';
import { FileText, PawPrint, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import PetInfoCard from '../../components/owner/OwnerPetInfoCard';

// Εισαγωγή του CSS
import '../../styles/MedicalFolder.css'; 

const translateSpecies = (species) => {
    const s = species?.toLowerCase();
    if (s === 'dog' || s === 'σκύλος') return 'Σκύλος';
    if (s === 'cat' || s === 'γάτα') return 'Γάτα';
    return species;
};

const translateGender = (gender) => {
    const g = gender?.toLowerCase();
    if (g === 'male' || g === 'αρσενικό') return 'Αρσενικό';
    if (g === 'female' || g === 'θηλυκό') return 'Θηλυκό';
    return gender;
};

// --- ΝΕΟ: Helper για μετατροπή ελληνικής ημερομηνίας σε Date Object ---
const parseGreekDate = (dateString) => {
    if (!dateString) return new Date(0); // Αν είναι κενό, το βάζουμε πολύ παλιά

    // Λεξικό μηνών
    const greekMonths = {
        'Ιανουαρίου': 0, 'Φεβρουαρίου': 1, 'Μαρτίου': 2, 'Απριλίου': 3, 'Μαΐου': 4, 'Ιουνίου': 5,
        'Ιουλίου': 6, 'Αυγούστου': 7, 'Σεπτεμβρίου': 8, 'Οκτωβρίου': 9, 'Νοεμβρίου': 10, 'Δεκεμβρίου': 11,
        'Ιαν': 0, 'Φεβ': 1, 'Μαρ': 2, 'Απρ': 3, 'Μαι': 4, 'Ιουν': 5,
        'Ιουλ': 6, 'Αυγ': 7, 'Σεπ': 8, 'Οκτ': 9, 'Νοε': 10, 'Δεκ': 11
    };

    // Προσπάθεια ανάλυσης φορμάτ "27 Ιουνίου 2024"
    const parts = dateString.split(' ');
    if (parts.length >= 3) {
        const day = parseInt(parts[0], 10);
        const monthStr = parts[1];
        const year = parseInt(parts[2], 10);
        
        // Αν βρούμε τον μήνα στο λεξικό
        if (greekMonths.hasOwnProperty(monthStr)) {
            return new Date(year, greekMonths[monthStr], day);
        }
    }

    // Fallback: Αν είναι ήδη σε διεθνές φορμάτ (YYYY-MM-DD) ή άλλο που αναγνωρίζει η JS
    const stdDate = new Date(dateString);
    return isNaN(stdDate.getTime()) ? new Date(0) : stdDate;
};

// --- CSS Overrides για την Εκτύπωση ---
const customPrintStyles = `
  @media print {
    #printable-content { font-size: 13px !important; }
    .print-view .print-col table td { font-size: 15px !important; padding: 4px 0 !important; }
    .print-view .medical-table th { font-size: 15px !important; padding: 8px !important; }
    .print-view .medical-table td { font-size: 15px !important; padding: 8px !important; }
    .print-view h3 { font-size: 16px !important; margin-top: 25px !important; }
    .print-only-header h1 { font-size: 24px !important; }
  }
`;

// --- Helper Component: Πίνακας με δυνατότητα Ταξινόμησης ---
const SimpleReadOnlyTable = ({ columns, data, onSort, sortConfig, showIndex = false }) => (
  <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
    <table className="medical-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
          {showIndex && (
            <th style={{ width:'30px', padding:'8px', border:'1px solid #ccc', background:'#eee', color:'#555', textAlign:'center'}}>
              #
            </th>
          )}
          
          {columns.map((col, idx) => {
             const isActive = sortConfig && sortConfig.key === col.key;
             const isSortable = !!onSort;

             return (
              <th 
                key={idx} 
                onClick={() => isSortable && onSort(col.key)}
                style={{ 
                    padding: '10px 15px', 
                    textAlign: 'left', 
                    color: isActive ? '#0277bd' : '#333',
                    fontSize: '13px', 
                    border: '1px solid #ccc', 
                    background: isActive ? '#e1f5fe' : '#eee',
                    cursor: isSortable ? 'pointer' : 'default',
                    userSelect: 'none',
                    transition: 'background 0.2s'
                }}
                title={isSortable ? "Πατήστε για ταξινόμηση" : ""}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                  {col.label}
                  {isActive && (
                    sortConfig.direction === 'asc' 
                        ? <ArrowUp size={14} strokeWidth={3} /> 
                        : <ArrowDown size={14} strokeWidth={3} />
                  )}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 ? (
          data.map((row, rIdx) => (
            <tr key={rIdx} style={{ borderBottom: '1px solid #ccc' }}>
              {showIndex && (
                <td style={{ padding:'8px', border:'1px solid #ccc', textAlign:'center', color:'#555', fontSize:'13px'}}>
                    {rIdx + 1}
                </td>
              )}
              
              {columns.map((col, cIdx) => (
                <td key={cIdx} style={{ padding: '8px', color: '#333', fontSize: '13px', border: '1px solid #ccc' }}>
                  {row[col.key] || '-'}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length + (showIndex ? 1 : 0)} style={{ padding: '20px', textAlign: 'center', color: '#777', fontStyle: 'italic', border: '1px solid #ccc' }}>
              Δεν υπάρχουν καταχωρήσεις.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

const OwnerMedicalFolder = ({ selectedPet, owner, onSavePet, defaultTab = 'info' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  
  // Default: Ταξινόμηση 'desc' (Φθίνουσα) για να είναι τα πιο πρόσφατα πρώτα
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  useEffect(() => { setActiveTab(defaultTab); }, [defaultTab]);

  const history = selectedPet?.medical_history || {};
  
  const rawVisits = useMemo(() => {
    if (!selectedPet) return [];
    const visits = [];
    
    if (history.vaccines) {
        history.vaccines.forEach(v => visits.push({ 
            date: v.date, 
            reason: `Εμβολιασμός: ${v.product}`, 
            vet: v.vet,
            type: 'vaccine'
        }));
    }
    if (history.surgeries) {
        history.surgeries.forEach(s => visits.push({ 
            date: s.date, 
            reason: `Επέμβαση: ${s.type}`, 
            vet: s.vet,
            type: 'surgery'
        }));
    }
    if (history.exams) {
        history.exams.forEach(e => visits.push({ 
            date: e.date, 
            reason: `Εξέταση: ${e.reason}`, 
            vet: e.vet,
            type: 'exam'
        }));
    }
    return visits;
  }, [history, selectedPet]);

  // --- Λογική Ταξινόμησης (Διορθωμένη για Ελληνικά) ---
  const sortedVisits = useMemo(() => {
    let sortableItems = [...rawVisits];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];

        // 1. Ταξινόμηση Ημερομηνίας με χρήση του parseGreekDate
        if (sortConfig.key === 'date') {
             const dateA = parseGreekDate(valA);
             const dateB = parseGreekDate(valB);
             
             // Descending: Πιο πρόσφατο (μεγαλύτερο) πρώτο -> B - A
             return sortConfig.direction === 'asc' 
                ? dateA - dateB 
                : dateB - dateA;
        }

        // 2. Ταξινόμηση Κειμένου
        if (!valA) valA = '';
        if (!valB) valB = '';
        
        return sortConfig.direction === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
      });
    }
    return sortableItems;
  }, [rawVisits, sortConfig]);

  if (!selectedPet) return null;

  const requestSort = (key) => {
    let direction = 'asc';
    // Αν είναι ήδη ενεργό το κλειδί και είναι asc, το γυρνάμε σε desc
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    // Αν αλλάξουμε στήλη, ξεκινάμε με desc για ημερομηνίες (πιο λογικό) ή asc για κείμενο
    else if (sortConfig.key !== key && key === 'date') {
        direction = 'desc';
    }
    
    setSortConfig({ key, direction });
  };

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
    contentArea: { padding: '40px' }
  };

  return (
    <div id="printable-content">
      <style>{customPrintStyles}</style>
      
      {/* 1. SCREEN VIEW */}
      <div className="screen-view" style={styles.container}>
        <div style={styles.tabsHeader}>
          <button style={styles.tabBtn(activeTab === 'info')} onClick={() => setActiveTab('info')}><PawPrint size={18} /> Βασικά Στοιχεία</button>
          <button style={styles.tabBtn(activeTab === 'health')} onClick={() => setActiveTab('health')}><FileText size={18} /> Βιβλιάριο Υγείας</button>
          <button style={styles.tabBtn(activeTab === 'history')} onClick={() => setActiveTab('history')}><Calendar size={18} /> Ιστορικό Επισκέψεων</button>
        </div>

        <div style={styles.contentArea}>
          {activeTab === 'info' && <div className="animate-fade-in"><PetInfoCard pet={selectedPet} onSave={onSavePet} /></div>}
          
          {activeTab === 'health' && (
            <div className="animate-fade-in">
              <h3 style={{marginTop: 0, color: '#333'}}>Πρόγραμμα Εμβολιασμών</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Σκεύασμα', key: 'product' }, { label: 'Λόγος', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επόμενη Δόση', key: 'next' }]}
                  data={history.vaccines || []}
              />
              <h3 style={{color: '#333'}}>Διαγνωστικές Εξετάσεις</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Εξέταση', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επανάληψη', key: 'next' }]}
                  data={history.exams || []}
              />
              <h3 style={{color: '#333'}}>Χειρουργικές Επεμβάσεις</h3>
              <SimpleReadOnlyTable 
                  columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Επέμβαση', key: 'type' }, { label: 'Κτηνίατρος', key: 'vet' }]}
                  data={history.surgeries || []}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-in">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                  <h3 style={{margin:0, color: '#333'}}>Αναλυτικό Ιστορικό Επισκέψεων</h3>
                  <span style={{fontSize:'0.85rem', color:'#666', fontStyle:'italic'}}>
                      *Πατήστε στις επικεφαλίδες του πίνακα για ταξινόμηση
                  </span>
              </div>
              
              <SimpleReadOnlyTable 
                  columns={[
                      { label: 'Ημερομηνία', key: 'date' }, 
                      { label: 'Λόγος Επίσκεψης', key: 'reason' }, 
                      { label: 'Κτηνίατρος', key: 'vet' }
                  ]}
                  data={sortedVisits}
                  onSort={requestSort}
                  sortConfig={sortConfig}
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. PRINT VIEW */}
      <div className="print-view">
         <div className="print-only-header">
            <h1>ΚΤΗΝΙΑΤΡΙΚΟΣ ΦΑΚΕΛΟΣ</h1>
            <h3>Ασθενής: {selectedPet.name} | Ιδιοκτήτης: {owner ? `${owner.name} ${owner.surname}` : '-'}</h3>
         </div>

         <div className="print-info-grid">
            <div className="print-col">
                <h3 style={{margin: '0 0 10px 0', borderBottom: '1px solid #ccc', textTransform:'uppercase', fontSize:'13px', fontWeight:'bold'}}>ΣΤΟΙΧΕΙΑ ΚΑΤΟΙΚΙΔΙΟΥ</h3>
                <table style={{width: '100%', fontSize: '13px'}}>
                    <tbody>
                        <tr><td style={{fontWeight:'bold', width:'40%'}}>Όνομα</td><td>{selectedPet.name}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Microchip</td><td>{selectedPet.microchip}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Είδος</td><td>{translateSpecies(selectedPet.species)}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Ράτσα</td><td>{selectedPet.breed}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Φύλο</td><td>{translateGender(selectedPet.gender)}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Χρώμα</td><td>{selectedPet.color}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Ημ/νία Γέννησης</td><td>{selectedPet.birth_date}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Βάρος</td><td>{selectedPet.weight_kg}</td></tr>
                    </tbody>
                </table>
            </div>

            {owner && (
                <div className="print-col">
                    <h3 style={{margin: '0 0 10px 0', borderBottom: '1px solid #ccc', textTransform:'uppercase', fontSize:'13px', fontWeight:'bold'}}>ΣΤΟΙΧΕΙΑ ΙΔΙΟΚΤΗΤΗ</h3>
                    <table style={{width: '100%', fontSize: '13px'}}>
                        <tbody>
                            <tr><td style={{fontWeight:'bold', width:'30%'}}>ΑΦΜ</td><td>{owner.afm}</td></tr>
                            <tr><td style={{fontWeight:'bold'}}>Όνομα</td><td>{owner.name}</td></tr>
                            <tr><td style={{fontWeight:'bold'}}>Επώνυμο</td><td>{owner.surname}</td></tr>
                            <tr><td style={{fontWeight:'bold'}}>Διεύθυνση</td><td>{owner.address}</td></tr>
                            <tr><td style={{fontWeight:'bold'}}>Τηλέφωνο</td><td>{owner.phone}</td></tr>
                            <tr><td style={{fontWeight:'bold'}}>Email</td><td>{owner.email}</td></tr>
                        </tbody>
                    </table>
                </div>
            )}
         </div>

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΕΜΒΟΛΙΑΣΜΟΙ</h3>
         <SimpleReadOnlyTable 
            showIndex={true} 
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Σκεύασμα', key: 'product' }, { label: 'Λόγος', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επόμενος', key: 'next' }]}
            data={history.vaccines || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΕΠΕΜΒΑΣΕΙΣ</h3>
         <SimpleReadOnlyTable 
            showIndex={true}
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Επέμβαση', key: 'type' }, { label: 'Κτηνίατρος', key: 'vet' }]}
            data={history.surgeries || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΔΙΑΓΝΩΣΤΙΚΕΣ ΕΞΕΤΑΣΕΙΣ</h3>
         <SimpleReadOnlyTable 
            showIndex={true}
            columns={[{ label: 'Ημερομηνία', key: 'date' }, { label: 'Εξέταση', key: 'reason' }, { label: 'Κτηνίατρος', key: 'vet' }, { label: 'Επόμενη', key: 'next' }]}
            data={history.exams || []}
         />
      </div>

    </div>
  );
};

export default OwnerMedicalFolder;