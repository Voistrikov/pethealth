import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  User, Calendar, Clock, CheckCircle, ChevronLeft, ChevronRight,
  MapPin, Search, PawPrint, AlertTriangle, Stethoscope
} from 'lucide-react';
import moment from 'moment';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import { useAuth } from '../../components/AuthContext';
import AppointmentScheduler from '../../components/owner/AppointmentScheduler';

import '../../styles/SubPages.css';

const OwnerBookingPage = () => {
  const { microchip } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // --- State Initialization ---
  const isRegistration = location.state?.isRegistration || false;

  // State Steps
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Data States
  const [vets, setVets] = useState([]);
  const [recentVets, setRecentVets] = useState([]);
  const [showAllVets, setShowAllVets] = useState(false);
  const [existingAppointments, setExistingAppointments] = useState([]);

  // Selection States
  const [selectedVet, setSelectedVet] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);

  // Registration Flow State
  const [newPetDetails, setNewPetDetails] = useState({ name: '', species: 'dog', gender: 'male' });

  // Step 3 State
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [visitType, setVisitType] = useState(isRegistration ? 'registration' : 'vaccine');
  const [comments, setComments] = useState('');

  // Αν γίνεται επαναπρογραμματισμός, εδώ θα έχουμε το ID του παλιού ραντεβού
  const oldAppointmentId = location.state?.rescheduleId || null;

  // 1. Φόρτωση Δεδομένων
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const usersRes = await fetch('http://localhost:5000/users?role=vet');
        const userData = await usersRes.json();
        const doctors = Array.isArray(userData) ? userData : userData.users.filter(u => u.role === 'vet');
        setVets(doctors);

        const appRes = await fetch('http://localhost:5000/appointments');
        const appData = await appRes.json();
        setExistingAppointments(Array.isArray(appData) ? appData : appData.appointments || []);

        // Prefill Vet (αν ερχόμαστε από επαναπρογραμματισμό ή λίστα)
        if (location.state?.vetId) {
          const targetId = String(location.state.vetId);
          const preSelectedVet = doctors.find(d => String(d.id) === targetId);
          if (preSelectedVet) {
            setSelectedVet(preSelectedVet);
            setStep(2);
          }
        }

        // Recent Vets logic...
        if (user?.owner_details?.pets) {
          const historyVetNames = new Set();
          user.owner_details.pets.forEach(pet => {
            const h = pet.medical_history || {};
            if (h.vaccines) h.vaccines.forEach(v => { if (v.vet) historyVetNames.add(v.vet); });
            if (h.exams) h.exams.forEach(e => { if (e.vet) historyVetNames.add(e.vet); });
          });
          const foundVets = doctors.filter(doc => {
            const docName = doc.name?.toLowerCase().trim() || "";
            const docSurname = doc.surname?.toLowerCase().trim() || "";
            return Array.from(historyVetNames).some(historyName => {
              const hNameLower = historyName.toLowerCase();
              return hNameLower.includes(docName) && hNameLower.includes(docSurname);
            });
          });
          setRecentVets(foundVets);
        }

      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) fetchData();

    // Prefill Pet (Only if NOT registration)
    if (user?.owner_details && !isRegistration) {
      if (microchip) {
        const pet = user.owner_details.pets.find(p => p.microchip === microchip);
        if (pet) setSelectedPet(pet);
      } else if (location.state?.petName) { // Από reschedule
        const pet = user.owner_details.pets.find(p => p.name === location.state.petName);
        if (pet) setSelectedPet(pet);
      } else if (user.owner_details.pets.length > 0) {
        setSelectedPet(user.owner_details.pets[0]);
      }
    }
  }, [user, microchip, location.state, isRegistration]);

  // --- Handlers ---
  const handleNext = () => {
    setErrorMessage('');
    if (step === 1 && !selectedVet) { setErrorMessage("Επιλέξτε Κτηνίατρο."); return; }

    if (step === 2) {
      if (isRegistration) {
        if (!newPetDetails.name.trim()) { setErrorMessage("Εισάγετε όνομα κατοικιδίου."); return; }
      } else {
        if (!selectedPet) { setErrorMessage("Επιλέξτε Κατοικίδιο."); return; }
      }
    }

    if (step === 3 && (!selectedDate || !selectedTime)) { setErrorMessage("Επιλέξτε Ημέρα και Ώρα."); return; }
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    setErrorMessage('');
    if (step > 1) setStep(step - 1);
    else navigate('/owner/my-appointments');
  };

  const handleBooking = async () => {
    setErrorMessage('');
    const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
    const startIso = moment(`${formattedDate}T${selectedTime}`).toISOString();
    const durationMinutes = 30;
    const endIso = moment(startIso).add(durationMinutes, 'minutes').toISOString();

    const petName = isRegistration ? newPetDetails.name : selectedPet.name;
    const petSpecies = isRegistration ? newPetDetails.species : selectedPet.species;
    const petMicrochip = isRegistration ? 'PENDING' : selectedPet.microchip;

    const newAppointment = {
      vetId: selectedVet.id,
      ownerId: user.id,
      petName: petName,
      // Τίτλος: (Τύπος) Επώνυμο
      title: `(${isRegistration ? 'R' : (visitType === 'vaccine' ? 'Ε' : (visitType === 'exam' ? 'Δ' : 'Χ'))}) ${user.surname}`,
      start: startIso,
      end: endIso,
      type: visitType,
      status: 'pending', // ΑΛΛΑΓΗ: Default status is 'pending'
      details: {
        ownerName: user.name, ownerSurname: user.surname, petType: petSpecies,
        petMicrochip: petMicrochip, visitType: visitType, comments: comments,
        // Include temp details for registration
        ...(isRegistration ? { tempPetDetails: newPetDetails } : {})
      }
    };

    try {
      // 1. Create NEW Appointment
      const res = await fetch('http://localhost:5000/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAppointment)
      });

      if (res.ok) {
        // 2. Αν είναι Reschedule, διαγράφουμε το παλιό
        if (oldAppointmentId) {
          await fetch(`http://localhost:5000/appointments/${oldAppointmentId}`, {
            method: 'DELETE'
          });
        }
        navigate('/owner/my-appointments');
      } else {
        setErrorMessage("Προέκυψε σφάλμα κατά την αποθήκευση.");
      }
    } catch (err) {
      setErrorMessage("Αδυναμία σύνδεσης με τον διακομιστή.");
    }
  };

  const renderStep1 = () => {
    const displayVets = showAllVets ? vets : recentVets;
    const title = showAllVets ? "Επιλογή Κτηνιάτρου" : "Οι Κτηνίατροί μου";
    return (
      <div style={styles.fadeIn}>
        <div style={styles.headerRow}>
          <h3 style={styles.stepTitle}>{title}</h3>
          {!showAllVets && (
            <button onClick={() => setShowAllVets(true)} style={styles.outlineBtn}>
              <Search size={16} /> Εύρεση Νέου
            </button>
          )}
        </div>
        <div style={styles.grid}>
          {displayVets.map(vet => (
            <div key={vet.id} onClick={() => { setSelectedVet(vet); setErrorMessage(''); }} style={{ ...styles.modernCard, ...(selectedVet?.id === vet.id ? styles.cardActive : {}) }}>
              <div style={styles.cardTitle}>Δρ. {vet.name} {vet.surname}</div>
              <div style={styles.cardSubtitle}>{vet.vet_details?.clinic_name || 'Ιδιώτης Κτηνίατρος'}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep2 = () => {
    if (isRegistration) {
      return (
        <div style={styles.fadeIn}>
          <h3 style={styles.stepTitle}>Στοιχεία Νέου Κατοικιδίου</h3>
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input
              type="text"
              placeholder="Όνομα Κατοικιδίου"
              value={newPetDetails.name}
              onChange={(e) => setNewPetDetails({ ...newPetDetails, name: e.target.value })}
              style={styles.input}
            />
            <select
              value={newPetDetails.species}
              onChange={(e) => setNewPetDetails({ ...newPetDetails, species: e.target.value })}
              style={styles.input}
            >
              <option value="dog">Σκύλος</option>
              <option value="cat">Γάτα</option>
              <option value="other">Άλλο</option>
            </select>
            <select
              value={newPetDetails.gender}
              onChange={(e) => setNewPetDetails({ ...newPetDetails, gender: e.target.value })}
              style={styles.input}
            >
              <option value="male">Αρσενικό</option>
              <option value="female">Θηλυκό</option>
            </select>
          </div>
        </div>
      );
    }

    return (
      <div style={styles.fadeIn}>
        <h3 style={styles.stepTitle}>Επιλογή Κατοικιδίου</h3>
        {selectedVet && (
          <div style={styles.summaryPill}>
            <Stethoscope size={16} /> <span>Επιλεγμένος Γιατρός: <strong>{selectedVet.name} {selectedVet.surname}</strong></span>
            <button onClick={() => setStep(1)} style={styles.textLink}>Αλλαγή</button>
          </div>
        )}
        <div style={styles.grid}>
          {user.owner_details.pets.map(p => (
            <div key={p.microchip} onClick={() => { setSelectedPet(p); setErrorMessage(''); }} style={{ ...styles.modernCard, ...(selectedPet?.microchip === p.microchip ? styles.cardActive : {}) }}>
              <div style={styles.cardTitle}>{p.name}</div>
              <div style={styles.cardSubtitle}>{p.species} • {p.gender}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep4 = () => (
    <div style={styles.fadeIn}>
      <h3 style={styles.stepTitle}>Επιβεβαίωση Ραντεβού (Εκκρεμεί Επιβεβαίωση)</h3>
      <div style={styles.receiptCard}>
        <div style={styles.receiptHeader}>
          <CheckCircle size={40} color="#d97706" /> {/* Πορτοκαλί για pending */}
          <h2>Σχεδόν Έτοιμοι!</h2>
          <p>Το ραντεβού θα σταλεί για επιβεβαίωση στον κτηνίατρο.</p>
        </div>
        <div style={styles.receiptBody}>
          <div style={styles.receiptItem}>
            <div style={styles.receiptLabel}>Κτηνίατρος</div>
            <div style={styles.receiptValue}>Δρ. {selectedVet?.name} {selectedVet?.surname}</div>
          </div>
          <div style={styles.receiptItem}>
            <div style={styles.receiptLabel}>Κατοικίδιο</div>
            <div style={styles.receiptValue}>{isRegistration ? `${newPetDetails.name} (Νέα Εγγραφή)` : selectedPet?.name}</div>
          </div>
          <div style={styles.receiptItem}>
            <div style={styles.receiptLabel}>Ημερομηνία & Ώρα</div>
            <div style={styles.receiptValue}>{moment(selectedDate).format('DD/MM/YYYY')} - {selectedTime}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: 'calc(100% - 250px)' }}>
          <h1 style={styles.pageTitle}>Προγραμματισμός Ραντεβού</h1>
          <div style={styles.contentArea}>
            {isLoading ? <div>Φόρτωση...</div> : (
              <>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && (
                  <AppointmentScheduler
                    selectedVet={selectedVet}
                    existingAppointments={existingAppointments}
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    selectedTime={selectedTime}
                    setSelectedTime={(t) => { setSelectedTime(t); setErrorMessage(''); }}
                    visitType={visitType}
                    setVisitType={setVisitType}
                    comments={comments}
                    setComments={setComments}
                  />
                )}
                {step === 4 && renderStep4()}
              </>
            )}
          </div>
          {errorMessage && <div style={styles.errorContainer}><AlertTriangle size={18} /><span>{errorMessage}</span></div>}
          <div style={styles.footerButtons}>
            <button onClick={handleBack} style={styles.backBtn}><ChevronLeft size={18} /> {step === 1 ? 'Επιστροφή' : 'Προηγούμενο'}</button>
            {step < 4 ? <button onClick={handleNext} style={styles.nextBtn}>Επόμενο <ChevronRight size={18} /></button> : <button onClick={handleBooking} style={styles.confirmBtn}>Ολοκλήρωση Κράτησης</button>}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

// Styles (Condensed)
const styles = {
  pageTitle: { fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', marginBottom: '40px', fontFamily: 'Segoe UI', textAlign: 'center' },
  contentArea: { maxWidth: '900px', margin: '0 auto', minHeight: '350px', backgroundColor: '#fff', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' },
  fadeIn: { animation: 'fadeIn 0.4s ease-out' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  stepTitle: { fontSize: '1.4rem', color: '#333', fontWeight: '700', margin: 0 },
  outlineBtn: { backgroundColor: 'transparent', color: '#2D9CDB', border: '1px solid #2D9CDB', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: '600' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' },
  modernCard: { display: 'flex', flexDirection: 'column', gap: '5px', padding: '20px 13px', borderRadius: '16px', border: '2px solid #f0f0f0', backgroundColor: '#fff', cursor: 'pointer', transition: 'all 0.2s', minWidth: '260px' },
  cardActive: { borderColor: '#2D9CDB', backgroundColor: '#f0f9ff', boxShadow: '0 8px 20px rgba(45, 156, 219, 0.15)', transform: 'translateY(-2px)' },
  cardTitle: { fontWeight: '700', color: '#1f2937', fontSize: '1.05rem' },
  cardSubtitle: { fontSize: '0.9rem', color: '#6b7280' },
  summaryPill: { display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '8px 16px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '20px', fontSize: '0.95rem', marginBottom: '25px' },
  textLink: { background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9rem', marginLeft: '5px' },
  receiptCard: { maxWidth: '500px', margin: '0 auto', backgroundColor: '#fff', border: '1px solid #eee', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' },
  receiptHeader: { backgroundColor: '#fff7ed', padding: '30px 20px', textAlign: 'center', borderBottom: '1px dashed #fed7aa' },
  receiptBody: { padding: '30px' },
  receiptItem: { marginBottom: '15px' },
  receiptLabel: { fontSize: '0.85rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '600' },
  receiptValue: { fontSize: '1.1rem', color: '#1f2937', fontWeight: '600' },
  errorContainer: { maxWidth: '900px', margin: '20px auto 0', padding: '12px 20px', backgroundColor: '#fef2f2', color: '#b91c1c', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center', border: '1px solid #fecaca' },
  input: { padding: '12px', borderRadius: '12px', border: '1px solid #d1d5db', fontSize: '1rem', width: '100%' },
  footerButtons: { maxWidth: '900px', margin: '30px auto 0', display: 'flex', justifyContent: 'space-between' },
  backBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', border: '2px solid #f3f4f6', color: '#6b7280', backgroundColor: 'white', borderRadius: '12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600' },
  nextBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 30px', border: 'none', color: 'white', backgroundColor: '#2D9CDB', borderRadius: '12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', boxShadow: '0 4px 12px rgba(45, 156, 219, 0.3)' },
  confirmBtn: { padding: '14px 40px', border: 'none', color: 'white', backgroundColor: '#27AE60', borderRadius: '12px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(39, 174, 96, 0.3)' }
};

export default OwnerBookingPage;