import React, { useRef, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useNavigate } from 'react-router-dom';
import { Printer, Calendar } from 'lucide-react';

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar';
import VetMedicalFolder from '../../components/vet/VetMedicalFolder';

// Context & Styles
import { useVetPatient } from '../../components/VetPatientContext';
import '../../styles/MedicalFolder.css';

const VetPetRecordPage = () => {
  const { selectedPet, searchResult } = useVetPatient();
  const navigate = useNavigate();
  const componentRef = useRef();

  // Αν δεν υπάρχει επιλεγμένο ζώο, επιστροφή στην αναζήτηση
  useEffect(() => {
    if (!selectedPet) {
      navigate('/vet/my-patient');
    }
  }, [selectedPet, navigate]);

  // Λειτουργία Εκτύπωσης
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Medical_Record_${selectedPet?.name || 'Pet'}`,
  });

  // Λειτουργία Προγραμματισμού Ραντεβού
  const handleScheduleAppointment = () => {
    if (!selectedPet || !searchResult?.owner) return;

    const owner = searchResult.owner;

    // Κανονικοποίηση του είδους ζώου (dog/cat) για να ταιριάζει με το AppointmentModal
    // Ελέγχουμε αν το string περιέχει "σκύ" (Σκύλος/σκυλί) ή "γάτ" (Γάτα/γατί)
    let normalizedType = '';
    const speciesLower = (selectedPet.species || '').toLowerCase();
    
    if (speciesLower.includes('σκύ') || speciesLower.includes('dog') || speciesLower.includes('κύων')) {
        normalizedType = 'dog';
    } else if (speciesLower.includes('γάτ') || speciesLower.includes('cat') || speciesLower.includes('ailur')) {
        normalizedType = 'cat';
    }

    // Δεδομένα για προ-συμπλήρωση (Prefill)
    const prefillData = {
      ownerName: owner.name,
      ownerSurname: owner.surname,
      petName: selectedPet.name,
      petMicrochip: selectedPet.microchip,
      petType: normalizedType
    };

    // Πλοήγηση στη σελίδα ραντεβού μεταφέροντας τα δεδομένα στο state
    // ΣΗΜΕΙΩΣΗ: Βεβαιωθείτε ότι το route στο App.js είναι '/vet/appointments' 
    // (ή αλλάξτε το εδώ σε '/vet/my-appointments' αν έτσι το έχετε ορίσει).
    navigate('/vet/my-appointments', { state: { prefill: prefillData } });
  };

  if (!selectedPet) return null; // Αποφυγή render αν γίνεται redirect

  const owner = searchResult?.owner;

  // Header που εμφανίζεται ΜΟΝΟ στην εκτύπωση
  const PrintHeader = (
    <div style={{ display: 'none' }} className="print-only-header">
      <h1>ΚΤΗΝΙΑΤΡΙΚΟΣ ΦΑΚΕΛΟΣ</h1>
      <h3>Ασθενής: {selectedPet.name} | Ιδιοκτήτης: {owner?.name + " " + owner?.surname}</h3>
      <hr style={{ borderTop: '2px solid #000', margin: '20px 0' }} />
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

      <div className="page-container" style={{backgroundColor: '#f8f9fa'}}>
        <div className="main-area">
          <h1 className="page-title">Κτηνιατρικός Φάκελος</h1>

          {/* Κουμπιά Ενεργειών */}
          <div className="folder-actions no-print">
            <button className="action-btn btn-print" onClick={handlePrint}>
              <Printer size={20} /> Εκτύπωση Βιβλιαρίου
            </button>
            
            <button
              className="action-btn btn-appointment"
              onClick={handleScheduleAppointment}
            >
              <Calendar size={20} /> Προγραμματισμός Ραντεβού
            </button>
          </div>

          {/* Περιεχόμενο Φακέλου (Ιστορικό, Εμβόλια, Εξετάσεις κτλ) */}
          <VetMedicalFolder
            ref={componentRef} // Αν το VetMedicalFolder χρησιμοποιεί forwardRef
            // Εναλλακτικά, αν το VetMedicalFolder δέχεται το ref σε prop όπως "printableRef":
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