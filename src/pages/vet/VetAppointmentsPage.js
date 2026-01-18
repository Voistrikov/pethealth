import React, { useEffect } from 'react'; // Αφαιρέθηκε το useState για prefillData γιατί το χειρίζεται το hook
import { useLocation } from 'react-router-dom';
import { X, CheckCircle, XCircle, AlertCircle } from 'lucide-react'; // Προσθήκη AlertCircle

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import AppointmentModal from '../../components/vet/AppointmentModal';
import VetCalendar from '../../components/vet/VetCalendar';
import AppointmentQuickView from '../../components/vet/AppointmentQuickView';

import { useVetAppointments } from '../../components/vet/useVetAppointments';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const VetAppointmentsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  const {
    appointments, availabilityEvents,
    currentDate, view, is12Hour, showAvailabilityLayer, calendarMin, calendarMax,
    showModal, selectedSlot, selectedAppointment, saveError, uiMessage,
    
    // Νέα πεδία από το hook
    pendingPatient, setPendingPatient, showToast,

    setCurrentDate, setView, setIs12Hour, setShowAvailabilityLayer,
    setShowModal, closeToast,
    handleSelectSlot, handleManualNewAppointment, handleSaveAppointment,
    handleSelectEvent, isWithinOperatingHours,
    handleCloseQuickView, handleCancelAppointment, handleRescheduleClick, handleGoToDetails
  } = useVetAppointments();

  // --- Effect: Λήψη δεδομένων από Medical Folder ---
  useEffect(() => {
    if (location.state && location.state.prefill) {
      const data = location.state.prefill;
      
      // 1. Αποθηκεύουμε τα δεδομένα "στην αναμονή"
      setPendingPatient(data);
      
      // 2. Ενημερώνουμε τον χρήστη
      showToast(`Παρακαλώ επιλέξτε ημέρα και ώρα στο ημερολόγιο για τον ασθενή: ${data.petName}`, "info");

      // 3. Καθαρίζουμε το history state
      window.history.replaceState({}, document.title);
    }
  }, [location, setPendingPatient, showToast]);

  const handleCloseModal = () => {
      setShowModal(false);
      // Προαιρετικά: αν κλείσει το modal χωρίς save, κρατάμε το pendingPatient ή το σβήνουμε;
      // Συνήθως αν ακυρώσει, ίσως θέλει να επιλέξει άλλη ώρα, οπότε το κρατάμε.
      // Αν θέλετε να το σβήνετε: setPendingPatient(null);
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><VetNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: '1220px', position: 'relative', backgroundColor: '#f8f9fa' }}>

          <div style={styles.topSection}>
            <div style={styles.titleArea}>
              <h1 style={styles.pageTitle}>τα Ραντεβού μου</h1>
            </div>
            {/* Οπτική ένδειξη ότι είμαστε σε διαδικασία επιλογής */}
            {pendingPatient && (
               <div style={styles.pendingBanner}>
                  <AlertCircle size={20} />
                  <span>Επιλέξτε ώρα για: <strong>{pendingPatient.petName}</strong> ({pendingPatient.ownerSurname})</span>
                  <button onClick={() => setPendingPatient(null)} style={styles.cancelPendingBtn} title="Ακύρωση επιλογής"><X size={16}/></button>
               </div>
            )}
          </div>

          <div style={styles.calendarWrapper}>
            <VetCalendar
              appointments={appointments}
              availabilityEvents={availabilityEvents} // Για τον έλεγχο overlap/operating hours
              is12Hour={is12Hour}
              showAvailabilityLayer={showAvailabilityLayer}
              view={view}
              date={currentDate}
              min={calendarMin}
              max={calendarMax}
              handleSelectSlot={handleSelectSlot}
              handleSelectEvent={handleSelectEvent}
              handleManualNewAppointment={handleManualNewAppointment}
              onNavigate={setCurrentDate}
              onView={setView}
              setIs12Hour={setIs12Hour}
              setShowAvailabilityLayer={setShowAvailabilityLayer}
              isWithinOperatingHours={isWithinOperatingHours}
            />
          </div>

          <AppointmentQuickView 
            appointment={selectedAppointment}
            onClose={handleCloseQuickView}
            onCancel={handleCancelAppointment}
            onReschedule={handleRescheduleClick}
            onDetails={handleGoToDetails}
          />

          {uiMessage && (
            <div style={{ 
                ...styles.toast, 
                ...(uiMessage.type === 'error' ? styles.toastError : uiMessage.type === 'info' ? styles.toastInfo : styles.toastSuccess) 
            }}>
              {uiMessage.type === 'error' ? <XCircle size={20} /> : (uiMessage.type === 'info' ? <AlertCircle size={20}/> : <CheckCircle size={20} />)}
              <span>{uiMessage.text}</span>
              <button onClick={closeToast} style={styles.closeToastBtn}><X size={14}/></button>
            </div>
          )}

          <AppointmentModal 
            isOpen={showModal} 
            onClose={handleCloseModal} 
            onSave={handleSaveAppointment} 
            selectedSlot={selectedSlot} 
            apiError={saveError} 
            // ΕΔΩ ΕΙΝΑΙ Η ΜΑΓΕΙΑ: Αν υπάρχει pendingPatient, το χρησιμοποιεί για prefill.
            // Αν κάνουμε edit (selectedAppointment), έχει προτεραιότητα.
            prefillData={selectedAppointment || pendingPatient} 
          />

        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
  topSection: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', width: '98%' },
  titleArea: { display: 'flex', flexDirection: 'column' },
  pageTitle: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '10px', color: '#87CEEB', marginTop: '20px' },
  calendarWrapper: { backgroundColor: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #f3f4f6', overflow: 'hidden', transition: 'all 0.3s ease' },
  
  // Banner για Pending Patient
  pendingBanner: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '10px 20px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #bae6fd', animation: 'pulse 2s infinite' },
  cancelPendingBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#0369a1', display: 'flex', alignItems: 'center', marginLeft: '10px', padding: '4px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.5)' },

  // Toast Styles
  toast: { position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 9999, fontWeight: '600', fontSize: '0.95rem', backdropFilter: 'blur(8px)', animation: 'slideUp 0.3s' },
  toastSuccess: { backgroundColor: 'rgba(236, 253, 245, 0.95)', color: '#047857', border: '1px solid #a7f3d0' },
  toastError: { backgroundColor: 'rgba(254, 242, 242, 0.95)', color: '#b91c1c', border: '1px solid #fecaca' },
  toastInfo: { backgroundColor: 'rgba(239, 246, 255, 0.95)', color: '#1d4ed8', border: '1px solid #bfdbfe' }, // Μπλε για πληροφορίες
  toastNeutral: { backgroundColor: 'rgba(243, 244, 246, 0.95)', color: '#374151', border: '1px solid #e5e7eb' },
  closeToastBtn: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', alignItems: 'center' }
};

export default VetAppointmentsPage;