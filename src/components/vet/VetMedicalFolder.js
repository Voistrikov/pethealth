import React, { useState } from 'react';
import { PawPrint, User, Syringe, Activity, Stethoscope, ChevronDown } from 'lucide-react';
import PetInfoCard from '../PetInfoCard';
import OwnerInfoCard from '../OwnerInfoCard';
import { MedicalTable } from './VetMedicalComponents';
import { useVetPatient } from '../VetPatientContext';
import { useAuth } from '../AuthContext'; 
import '../../styles/VetMedicalFolder.css';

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

  // --- ΑΛΛΑΓΗ 1: Ημερομηνίες σε μορφή ISO (YYYY-MM-DD) για να δουλεύει το calendar picker ---
  const today = new Date();
  const todayISO = today.toISOString().split('T')[0]; // Π.χ. "2026-01-15"
  
  const nextYearDate = new Date(today);
  nextYearDate.setFullYear(today.getFullYear() + 1);
  const nextYearISO = nextYearDate.toISOString().split('T')[0];

  const vetName = user?.surname ? `Δρ. ${user.name.charAt(0)}. ${user.surname}` : '-';

  const [openSections, setOpenSections] = useState({
    pet: true,
    owner: false,
    vaccines: false,
    surgeries: false,
    exams: false
  });

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!selectedPet) return null;

  const owner = searchResult?.owner;
  const history = selectedPet.medical_history || { vaccines: [], surgeries: [], exams: [] };

  const handleUpdateHistory = (category, newList) => {
    const updatedPet = { 
        ...selectedPet, 
        medical_history: {
            ...selectedPet.medical_history,
            [category]: newList
        }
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
      
      {printHeader}

      <div className="print-info-grid">
          <div className="print-col">
              <CollapsibleSection icon={PawPrint} title="Στοιχεία Κατοικιδίου" 
                isOpen={openSections.pet} onToggle={() => toggleSection('pet')}>
                <PetInfoCard pet={selectedPet} onSave={handleSavePetInfo} />
              </CollapsibleSection>
          </div>

          <div className="print-col">
              <CollapsibleSection icon={User} title="Στοιχεία Ιδιοκτήτη" 
                isOpen={openSections.owner} onToggle={() => toggleSection('owner')}>
                <OwnerInfoCard owner={owner} onSave={handleSaveOwnerInfo} />
              </CollapsibleSection>
          </div>
      </div>

      <div className="print-medical-history">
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
                // Περνάμε τις ISO ημερομηνίες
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

    </div>
  );
};

export default VetMedicalFolder;