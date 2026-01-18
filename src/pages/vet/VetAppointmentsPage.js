import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { X, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

// Components Layout
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';

// Components Λειτουργικότητας
import AppointmentModal from '../../components/vet/AppointmentModal';
import VetCalendar from '../../components/vet/VetCalendar';
import AppointmentQuickView from '../../components/vet/AppointmentQuickView';

// Hook Λογικής & Context
import { useVetAppointments } from '../../components/vet//useVetAppointments';
import { useAuth } from '../../components/AuthContext'; // Import πάντα στην κορυφή

// Styles
import '../../styles/SubPages.css';

const VetAppointmentsPage = () => {
  const { user } = useAuth(); 
  const location = useLocation(); 

  // Destructuring όλων των δεδομένων από το Hook
  const {
    appointments, 
    availabilityEvents,
    currentDate, view, is12Hour, showAvailabilityLayer, calendarMin, calendarMax,
    
    showModal, selectedSlot, selectedAppointment, saveError, uiMessage,
    pendingPatient, setPendingPatient, showToast,

    setCurrentDate, setView, setIs12Hour, setShowAvailabilityLayer,
    setSelectedSlot, // Τώρα υπάρχει και εδώ
    setShowModal, closeToast,

    handleSelectSlot, handleManualNewAppointment, handleSaveAppointment,
    handleSelectEvent, isWithinOperatingHours,
    
    handleCloseQuickView, 
    handleCancelAppointment, 
    handleDeleteAppointment, // Νέο
    handleConfirmAppointment, // Νέο
    handleRescheduleClick, 
    handleGoToDetails
  } = useVetAppointments();

  // --- Effect: Διαχείριση Προ-συμπλήρωσης από άλλη σελίδα ---
  useEffect(() => {
    if (location.state && location.state.prefill) {
      const data = location.state.prefill;
      setPendingPatient(data); // Το βάζουμε σε pending mode
      showToast(`Παρακαλώ επιλέξτε ώρα για τον ασθενή: ${data.petName}`, "info");
      window.history.replaceState({}, document.title);
    }
  }, [location, setPendingPatient, showToast]);

  const handleCloseModal = () => {
      setShowModal(false);
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><VetNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: '1220px', position: 'relative', backgroundColor: '#f8f9fa' }}>

          {/* Τίτλος & Banner */}
          <div style={styles.topSection}>
            <div style={styles.titleArea}>
              <h1 style={styles.pageTitle}>τα Ραντεβού μου</h1>
            </div>
            {pendingPatient && (
               <div style={styles.pendingBanner}>
                  <AlertCircle size={20} />
                  <span>Επιλέξτε ώρα για: <strong>{pendingPatient.petName}</strong> ({pendingPatient.ownerSurname})</span>
                  <button onClick={() => setPendingPatient(null)} style={styles.cancelPendingBtn}><X size={16}/></button>
               </div>
            )}
          </div>

          {/* Ημερολόγιο */}
          <div style={styles.calendarWrapper}>
            <VetCalendar
              appointments={appointments}
              availabilityEvents={availabilityEvents}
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

          {/* Quick View Popup */}
          <AppointmentQuickView 
            appointment={selectedAppointment}
            onClose={handleCloseQuickView}
            onCancel={handleCancelAppointment}
            onDelete={handleDeleteAppointment}   // Περνάμε τη συνάρτηση διαγραφής
            onConfirm={handleConfirmAppointment} // Περνάμε τη συνάρτηση επιβεβαίωσης
            onReschedule={handleRescheduleClick}
            onDetails={handleGoToDetails}
          />

          {/* Toast Μηνύματα */}
          {uiMessage && (
            <div style={{ 
                ...styles.toast, 
                ...(uiMessage.type === 'error' ? styles.toastError : uiMessage.type === 'info' ? styles.toastInfo : styles.toastSuccess) 
            }}>
              {uiMessage.type === 'error' ? <XCircle size={20} /> : <CheckCircle size={20} />}
              <span>{uiMessage.text}</span>
              <button onClick={closeToast} style={styles.closeToastBtn}><X size={14}/></button>
            </div>
          )}

          {/* Modal */}
          <AppointmentModal 
            isOpen={showModal} 
            onClose={handleCloseModal} 
            onSave={handleSaveAppointment} 
            selectedSlot={selectedSlot} 
            apiError={saveError} 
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
  pageTitle: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '0px', color: '#87CEEB', marginTop: '20px' },
  calendarWrapper: { backgroundColor: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #f3f4f6', overflow: 'hidden', transition: 'all 0.3s ease' },
  
  pendingBanner: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '10px 20px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #bae6fd', animation: 'pulse 2s infinite' },
  cancelPendingBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#0369a1', display: 'flex', alignItems: 'center', marginLeft: '10px', padding: '4px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.5)' },

  toast: { position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 9999, fontWeight: '600', fontSize: '0.95rem', backdropFilter: 'blur(8px)', animation: 'slideUp 0.3s' },
  toastSuccess: { backgroundColor: 'rgba(236, 253, 245, 0.95)', color: '#047857', border: '1px solid #a7f3d0' },
  toastError: { backgroundColor: 'rgba(254, 242, 242, 0.95)', color: '#b91c1c', border: '1px solid #fecaca' },
  toastInfo: { backgroundColor: 'rgba(239, 246, 255, 0.95)', color: '#1d4ed8', border: '1px solid #bfdbfe' },
  closeToastBtn: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', alignItems: 'center' }
};

export default VetAppointmentsPage;