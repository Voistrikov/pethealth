import React, { useState, useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useNavigate } from 'react-router-dom';
import { Search, Printer, PawPrint, User, Syringe, Activity, Stethoscope, ChevronDown } from 'lucide-react';

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar';
import VetMedicalFolder from '../../components/vet/VetMedicalFolder'; 

// Context & Styles
import { useVetPatient } from '../../components/vet/VetPatientContext';
import '../../styles/VetMedicalFolder.css'; 

const VetPetRecordPage = () => {
  const { selectedPet, searchResult, clearSearch } = useVetPatient();
  const navigate = useNavigate();
  const componentRef = useRef();

  const handleNewSearch = () => {
    clearSearch();
    navigate('/vet/my-patient');
  };

  const handlePrint = useReactToPrint({
    contentRef: componentRef, 
    documentTitle: `Medical_Record_${selectedPet?.name || 'Pet'}`,
    // Σημείωση: Στο CSS (@media print) έχουμε ορίσει τα sections να είναι πάντα ανοιχτά
    // οπότε δεν χρειάζεται περίπλοκη λογική εδώ.
  });

  if (!selectedPet) {
      return (
        navigate('/vet/my-patient')
      );
  }

  const owner = searchResult?.owner;

  // Το Header που θα εμφανίζεται ΜΟΝΟ στην εκτύπωση
  const PrintHeader = (
    <div style={{ display: 'none' }} className="print-only-header">
       <h1>ΙΑΤΡΙΚΟΣ ΦΑΚΕΛΟΣ</h1>
       <h3>Ασθενής: {selectedPet.name} | Ιδιοκτήτης: {owner.name + " " + owner.surname}</h3>
       <hr style={{ borderTop: '2px solid #000', margin: '20px 0' }}/>
    </div>
  );

  return (
    <div className="landing-container">
      <div className="no-print">
         <Header />
         <Breadcrumb
            paths={[
            { name: "Κτηνίατρος", url: "/vet" },
            { name: "ο Ασθενής μου", url: "/vet/my-patient" },
            { name: "Κτηνιατρικός Φάκελος", url: null }
            ]}
         />
         <VetNavbar isPatientFound={true} />
      </div>

      <div className="page-container">
        <div className="main-area">
            <h1 className="page-title">Κτηνιατρικός Φάκελος</h1>
            
            {/* Κουμπιά Ενεργειών */}
            <div className="folder-actions no-print">
                <button className="action-btn btn-print" onClick={handlePrint}>
                    <Printer size={20} /> Εκτύπωση Βιβλιαρίου
                </button>
            </div>

            {/* Χρήση του Component Φακέλου */}
            <VetMedicalFolder 
               printableRef={componentRef} 
               printHeader={PrintHeader} 
            />
            
        </div>
      </div>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
};

export default VetPetRecordPage;