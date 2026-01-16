import React, { useState } from 'react';
import { PawPrint, User, Syringe, Activity, Stethoscope, ChevronDown } from 'lucide-react';
import PetInfoCard from '../PetInfoCard';
import OwnerInfoCard from '../OwnerInfoCard';
import { MedicalTable } from './VetMedicalComponents';
import { useVetPatient } from '../VetPatientContext';
import { useAuth } from '../AuthContext'; 
import '../../styles/MedicalFolder.css';

// --- Helper Functions για Μετάφραση ---
const translateSpecies = (species) => {
    const s = species?.toLowerCase();
    if (s === 'dog' || s === 'σκύλος') return 'Σκύλος';
    if (s === 'cat' || s === 'γάτα') return 'Γάτα';
    return species; // Αν είναι κάτι άλλο, το επιστρέφουμε ως έχει
};

const translateGender = (gender) => {
    const g = gender?.toLowerCase();
    if (g === 'male' || g === 'αρσενικό') return 'Αρσενικό';
    if (g === 'female' || g === 'θηλυκό') return 'Θηλυκό';
    return gender;
};

// --- Helper Component για τους πίνακες της ΕΚΤΥΠΩΣΗΣ (Απλή HTML) ---
const PrintTable = ({ columns, data, showIndex = true }) => (
  <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
    <table className="medical-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
          {showIndex && <th style={{ width:'30px', padding:'8px', border:'1px solid #ccc', background:'#eee', color:'#555', textAlign:'center'}}>#</th>}
          {columns.map((col, idx) => (
            <th key={idx} style={{ padding: '8px', textAlign: 'left', color: '#333', fontSize: '0.85rem', border: '1px solid #ccc', background: '#eee' }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 ? (
          data.map((row, rIdx) => (
            <tr key={rIdx} style={{ borderBottom: '1px solid #ccc' }}>
              {showIndex && <td style={{ padding:'8px', border:'1px solid #ccc', textAlign:'center', color:'#555', fontSize:'0.85rem'}}>{rIdx + 1}</td>}
              {columns.map((col, cIdx) => (
                <td key={cIdx} style={{ padding: '8px', color: '#333', fontSize: '0.85rem', border: '1px solid #ccc' }}>
                  {row[col.key] || '-'}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length + (showIndex ? 1 : 0)} style={{ padding: '15px', textAlign: 'center', color: '#999', fontStyle: 'italic', border: '1px solid #ccc' }}>
              -
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

// --- Component Ακορντεόν (Για την Οθόνη) ---
const CollapsibleSection = ({ icon: Icon, title, isOpen, onToggle, children }) => (
  <div className="collapsible-wrapper">
    <div className="collapsible-header" onClick={onToggle}>
      <div className="header-icon-circle">
        <Icon size={22} />
      </div>
      <h3 className="header-title">{title}</h3>
      <ChevronDown size={20} className={`arrow-indicator ${isOpen ? 'open' : ''}`} />
    </div>
    <div className={`section-content ${isOpen ? 'expanded' : 'collapsed'}`}>
      {children}
    </div>
  </div>
);

const VetMedicalFolder = ({ printableRef, printHeader }) => {
  const { selectedPet, searchResult, updatePetData, updateOwnerData } = useVetPatient();
  const { user } = useAuth(); 

  // Dates Setup
  const today = new Date();
  const todayISO = today.toISOString().split('T')[0];
  const nextYearDate = new Date(today);
  nextYearDate.setFullYear(today.getFullYear() + 1);
  const nextYearISO = nextYearDate.toISOString().split('T')[0];
  const vetName = user?.surname ? `Δρ. ${user.name.charAt(0)}. ${user.surname}` : '-';

  const [openSections, setOpenSections] = useState({
    pet: true, owner: false, vaccines: false, surgeries: false, exams: false
  });

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!selectedPet) return null;

  const owner = searchResult?.owner;
  const history = selectedPet.medical_history || { vaccines: [], surgeries: [], exams: [] };

  // --- Handlers ---
  const handleUpdateHistory = (category, newList) => {
    const updatedPet = { 
        ...selectedPet, 
        medical_history: { ...selectedPet.medical_history, [category]: newList }
    };
    updatePetData(updatedPet);
  };

  const handleSavePetInfo = (newPetInfo) => {
      const updatedPet = { ...selectedPet, ...newPetInfo };
      updatePetData(updatedPet);
  };

  const handleSaveOwnerInfo = (newOwnerInfo) => {
      updateOwnerData(newOwnerInfo);
  };

  return (
    <div className="medical-folder-container" id="printable-content" ref={printableRef}>
      
      {/* =========================================================
          1. SCREEN VIEW (Διαδραστικό για τον Κτηνίατρο)
         ========================================================= */}
      <div className="screen-view">
          
          <CollapsibleSection icon={PawPrint} title="Στοιχεία Κατοικιδίου" 
            isOpen={openSections.pet} onToggle={() => toggleSection('pet')}>
            <PetInfoCard pet={selectedPet} onSave={handleSavePetInfo} />
          </CollapsibleSection>

          <CollapsibleSection icon={User} title="Στοιχεία Ιδιοκτήτη" 
            isOpen={openSections.owner} onToggle={() => toggleSection('owner')}>
            <OwnerInfoCard owner={owner} onSave={handleSaveOwnerInfo} />
          </CollapsibleSection>

          <CollapsibleSection icon={Syringe} title="Εμβολιασμοί" 
            isOpen={openSections.vaccines} onToggle={() => toggleSection('vaccines')}>
            <MedicalTable 
                columns={[
                    { label: 'Ημερομηνία', key: 'date' },
                    { label: 'Σκεύασμα', key: 'product' },
                    { label: 'Λόγος', key: 'reason' },
                    { label: 'Κτηνίατρος', key: 'vet' },
                    { label: 'Επόμενος', key: 'next' },
                ]}
                data={history.vaccines || []}
                onUpdateList={(newList) => handleUpdateHistory('vaccines', newList)}
                defaultValues={{ date: todayISO, vet: vetName, next: nextYearISO }}
            />
          </CollapsibleSection>

          <CollapsibleSection icon={Stethoscope} title="Επεμβάσεις" 
            isOpen={openSections.surgeries} onToggle={() => toggleSection('surgeries')}>
            <MedicalTable 
                columns={[
                    { label: 'Ημερομηνία', key: 'date' },
                    { label: 'Επέμβαση', key: 'type' },
                    { label: 'Κτηνίατρος', key: 'vet' },
                ]}
                data={history.surgeries || []}
                onUpdateList={(newList) => handleUpdateHistory('surgeries', newList)}
                defaultValues={{ date: todayISO, vet: vetName }}
            />
          </CollapsibleSection>

          <CollapsibleSection icon={Activity} title="Διαγνωστικές Εξετάσεις" 
            isOpen={openSections.exams} onToggle={() => toggleSection('exams')}>
            <MedicalTable 
                columns={[
                    { label: 'Ημερομηνία', key: 'date' },
                    { label: 'Εξέταση', key: 'reason' },
                    { label: 'Κτηνίατρος', key: 'vet' },
                    { label: 'Επόμενη', key: 'next' },
                ]}
                data={history.exams || []}
                onUpdateList={(newList) => handleUpdateHistory('exams', newList)}
                defaultValues={{ date: todayISO, vet: vetName, next: '' }}
            />
          </CollapsibleSection>
      </div>


      {/* =========================================================
          2. PRINT VIEW (Σταθερό για Εκτύπωση)
         ========================================================= */}
      <div className="print-view">
         
         <div className="print-only-header">
            <h1>ΚΤΗΝΙΑΤΡΙΚΟΣ ΦΑΚΕΛΟΣ</h1>
            <h3>Ασθενής: {selectedPet.name} | Ιδιοκτήτης: {owner ? `${owner.name} ${owner.surname}` : '-'}</h3>
         </div>

         <div className="print-info-grid">
            
            {/* Στήλη 1: Κατοικίδιο */}
            <div className="print-col">
                <h3 style={{margin: '0 0 10px 0', borderBottom: '1px solid #ccc', textTransform:'uppercase', fontSize:'1rem'}}>ΣΤΟΙΧΕΙΑ ΚΑΤΟΙΚΙΔΙΟΥ</h3>
                <table style={{width: '100%', fontSize: '0.85rem'}}>
                    <tbody>
                        <tr><td style={{fontWeight:'bold', width:'40%'}}>Όνομα</td><td>{selectedPet.name}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Microchip</td><td>{selectedPet.microchip}</td></tr>
                        {/* Μετάφραση Είδους */}
                        <tr><td style={{fontWeight:'bold'}}>Είδος</td><td>{translateSpecies(selectedPet.species)}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Ράτσα</td><td>{selectedPet.breed}</td></tr>
                        {/* Μετάφραση Φύλου */}
                        <tr><td style={{fontWeight:'bold'}}>Φύλο</td><td>{translateGender(selectedPet.gender)}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Χρώμα</td><td>{selectedPet.color}</td></tr>
                        <tr><td style={{fontWeight:'bold'}}>Ημ/νία Γέννησης</td><td>{selectedPet.birth_date}</td></tr>
                        {/* Η Ηλικία αφαιρέθηκε */}
                        <tr><td style={{fontWeight:'bold'}}>Βάρος</td><td>{selectedPet.weight_kg}</td></tr>
                    </tbody>
                </table>
            </div>

            {/* Στήλη 2: Ιδιοκτήτης */}
            {owner && (
                <div className="print-col">
                    <h3 style={{margin: '0 0 10px 0', borderBottom: '1px solid #ccc', textTransform:'uppercase', fontSize:'1rem'}}>ΣΤΟΙΧΕΙΑ ΙΔΙΟΚΤΗΤΗ</h3>
                    <table style={{width: '100%', fontSize: '0.85rem'}}>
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

         {/* Πίνακες Ιστορικού (Print Version) */}
         
         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΕΜΒΟΛΙΑΣΜΟΙ</h3>
         <PrintTable 
            columns={[
                { label: 'Ημερομηνία', key: 'date' }, 
                { label: 'Σκεύασμα', key: 'product' }, 
                { label: 'Λόγος', key: 'reason' }, 
                { label: 'Κτηνίατρος', key: 'vet' }, 
                { label: 'Επόμενος', key: 'next' }
            ]}
            data={history.vaccines || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΕΠΕΜΒΑΣΕΙΣ</h3>
         <PrintTable 
            columns={[
                { label: 'Ημερομηνία', key: 'date' }, 
                { label: 'Επέμβαση', key: 'type' }, 
                { label: 'Κτηνίατρος', key: 'vet' }
            ]}
            data={history.surgeries || []}
         />

         <h3 style={{borderBottom: '2px solid #333', paddingBottom: '5px', marginTop: '20px', textTransform:'uppercase'}}>ΔΙΑΓΝΩΣΤΙΚΕΣ ΕΞΕΤΑΣΕΙΣ</h3>
         <PrintTable 
            columns={[
                { label: 'Ημερομηνία', key: 'date' }, 
                { label: 'Εξέταση', key: 'reason' }, 
                { label: 'Κτηνίατρος', key: 'vet' }, 
                { label: 'Επόμενη', key: 'next' }
            ]}
            data={history.exams || []}
         />
      </div>

    </div>
  );
};

export default VetMedicalFolder;