import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/el';

export const useVetAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- State ---
  const [appointments, setAppointments] = useState([]);
  const [availabilityEvents, setAvailabilityEvents] = useState([]);
  const [usingDefaults, setUsingDefaults] = useState(false);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week');
  const [is12Hour, setIs12Hour] = useState(false);
  const [showAvailabilityLayer, setShowAvailabilityLayer] = useState(true);

  // Modal & Selection
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [pendingPatient, setPendingPatient] = useState(null);

  const [saveError, setSaveError] = useState(null);
  const [uiMessage, setUiMessage] = useState(null); // Κεντρικό μήνυμα (Toast)

  const [calendarMin, setCalendarMin] = useState(new Date(0, 0, 0, 8, 0));
  const [calendarMax, setCalendarMax] = useState(new Date(0, 0, 0, 22, 0));

  const showToast = useCallback((text, type = 'success') => {
    setUiMessage({ text, type });
    setTimeout(() => setUiMessage(null), 3000);
  }, []);

  const closeToast = () => setUiMessage(null);

  // --- Helpers ---
  
  // 1. Έλεγχος Ωραρίου Λειτουργίας
  const isWithinOperatingHours = useCallback((start, end) => {
    if (!user?.vet_details?.operating_hours) return true;

    const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayKey = dayKeys[start.getDay()]; 
    
    const shifts = user.vet_details.operating_hours[dayKey];

    if (!shifts || shifts.length === 0) return false;

    const toMinutes = (timeStr) => {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    };

    const startMinutes = start.getHours() * 60 + start.getMinutes();
    let endMinutes = end.getHours() * 60 + end.getMinutes();
    if (endMinutes === 0 && end.getDate() !== start.getDate()) endMinutes = 24 * 60;

    return shifts.some(shift => {
        const shiftStart = toMinutes(shift.start);
        const shiftEnd = toMinutes(shift.end);
        return startMinutes >= shiftStart && endMinutes <= shiftEnd;
    });
  }, [user]);

  // 2. Έλεγχος Επικάλυψης (Εξαιρούμε τα ακυρωμένα)
  const hasAppointmentOverlap = useCallback((start, end, excludeId = null) => {
    return appointments.some(app => {
      // Αγνοούμε τα ακυρωμένα
      if (app.status === 'cancelled') return false; 
      if (excludeId && String(app.id) === String(excludeId)) return false;
      
      const appStart = new Date(app.start);
      const appEnd = new Date(app.end);

      return (start < appEnd && end > appStart);
    });
  }, [appointments]);

  // --- Fetch ---
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const resApps = await fetch('http://localhost:5000/appointments');
        const dataApps = await resApps.json();
        const list = Array.isArray(dataApps) ? dataApps : (dataApps.appointments || []);
        
        const myAppointments = list
          .filter(app => String(app.vetId) === String(user.id))
          // ΦΙΛΤΡΟ: Κρύβουμε όσα ακύρωσε ο ΙΔΙΟΣ ο γιατρός (ώστε να ανοίξει το slot)
          .filter(app => {
              if (app.status === 'cancelled' && app.cancelledBy === 'vet') return false;
              return true;
          })
          .map(app => ({
            ...app,
            start: new Date(app.start),
            end: new Date(app.end),
            isAppointment: true
          }));
        setAppointments(myAppointments);
        setUsingDefaults(true);
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [user]);

  // --- Actions (ΧΩΡΙΣ POP-UPS) ---

  // 1. Επιλογή Ώρας στο Ημερολόγιο
  const handleSelectSlot = ({ start, end }) => {
      setSelectedAppointment(null);

      // Έλεγχοι με Toast αντί για Alert
      if (moment(start).isBefore(moment())) { 
          showToast("Δεν επιτρέπεται κράτηση στο παρελθόν.", "error"); 
          return; 
      }
      if (!isWithinOperatingHours(start, end)) { 
          showToast("Το ιατρείο είναι κλειστό.", "error"); 
          return; 
      }
      if (hasAppointmentOverlap(start, end, pendingPatient?.id)) { 
          showToast("Η ώρα είναι κατειλημμένη.", "error"); 
          return; 
      }

      setSaveError(null);
      setSelectedSlot({ start, end });
      setShowModal(true);
  };

  // 2. Χειροκίνητη Προσθήκη Ραντεβού
  const handleManualNewAppointment = () => {
      const now = new Date();
      // Στρογγυλοποίηση στο επόμενο 30λεπτο
      const minutes = now.getMinutes();
      const remainder = 30 - (minutes % 30);
      now.setMinutes(minutes + remainder, 0, 0);
      const end = new Date(now.getTime() + 30 * 60000);
      
      setSaveError(null);
      setSelectedSlot({ start: now, end: end });
      setShowModal(true);
  };

  // 3. Αποθήκευση (Δημιουργία ή Ενημέρωση)
  const handleSaveAppointment = async (formData) => {
      setSaveError(null);
      const start = new Date(formData.start);
      const end = new Date(formData.end);

      // Validation Checks (εμφάνιση σφάλματος στο modal)
      if (moment(start).isBefore(moment())) {
          setSaveError("Σφάλμα: Η ημερομηνία είναι στο παρελθόν."); return;
      }
      if (!isWithinOperatingHours(start, end)) {
          setSaveError("Σφάλμα: Το ιατρείο είναι κλειστό αυτές τις ώρες."); return;
      }
      if (hasAppointmentOverlap(start, end, formData.id)) {
          setSaveError("Σφάλμα: Υπάρχει άλλο ραντεβού εκείνη την ώρα."); return;
      }

      const status = 'confirmed'; 
      
      // Δημιουργία Τίτλου: (Ε/Δ/Χ) Επώνυμο
      let typeAbbr = 'Ε'; // Default: Εμβόλιο
      if (formData.visitType === 'exam') typeAbbr = 'Δ';
      else if (formData.visitType === 'surgery') typeAbbr = 'Χ';
      
      const title = `(${typeAbbr}) ${formData.ownerSurname || ''}`;

      try {
        if (formData.id) {
            // Update
            const updated = { ...formData, vetId: user.id, isAppointment: true, status, title };
            await fetch(`http://localhost:5000/appointments/${formData.id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(updated) });
            setAppointments(prev => prev.map(app => app.id === formData.id ? {...updated, start: new Date(updated.start), end: new Date(updated.end)} : app));
            showToast("Το ραντεβού ενημερώθηκε!");
        } else {
            // Create
            const newItem = { id: String(Date.now()), vetId: user.id, ...formData, status, isAppointment: true, title };
            await fetch('http://localhost:5000/appointments', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(newItem) });
            setAppointments(prev => [...prev, {...newItem, start: new Date(newItem.start), end: new Date(newItem.end)}]);
            showToast("Το ραντεβού δημιουργήθηκε!");
        }
        setShowModal(false); setSelectedAppointment(null); setPendingPatient(null);
      } catch (e) { setSaveError("Σφάλμα κατά την αποθήκευση."); }
  };

  // 4. Επιβεβαίωση (Confirm) - Χωρίς popup
  const handleConfirmAppointment = async (id) => {
      try {
          await fetch(`http://localhost:5000/appointments/${id}`, { 
              method: 'PATCH', 
              headers: {'Content-Type': 'application/json'}, 
              body: JSON.stringify({ status: 'confirmed' }) 
          });
          setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'confirmed' } : a));
          showToast("Το ραντεβού επιβεβαιώθηκε.");
          setSelectedAppointment(null);
      } catch(e) { showToast("Σφάλμα κατά την επιβεβαίωση.", "error"); }
  };

  // 5. Ακύρωση από Γιατρό (Soft Delete -> cancelledBy: 'vet') - Χωρίς popup
  const handleCancelAppointment = async (id) => { 
      try {
          await fetch(`http://localhost:5000/appointments/${id}`, { 
              method: 'PATCH', 
              headers: {'Content-Type': 'application/json'}, 
              body: JSON.stringify({
                  status: 'cancelled',
                  cancelledBy: 'vet' 
              }) 
          });
          // Αφαιρούμε από τη λίστα του γιατρού για να ελευθερωθεί το slot
          setAppointments(prev => prev.filter(a => a.id !== id));
          showToast("Ακυρώθηκε. Ο πελάτης θα ενημερωθεί.");
          setSelectedAppointment(null);
      } catch(e) { showToast("Σφάλμα κατά την ακύρωση.", "error"); }
  };

  // 6. Οριστική Διαγραφή (Hard Delete) - Χωρίς popup
  const handleDeleteAppointment = async (id) => { 
      try {
          await fetch(`http://localhost:5000/appointments/${id}`, { method: 'DELETE' });
          setAppointments(prev => prev.filter(a => a.id !== id));
          showToast("Διαγράφηκε οριστικά.");
          setSelectedAppointment(null);
      } catch(e) { showToast("Σφάλμα κατά τη διαγραφή.", "error"); }
  };

  const handleRescheduleClick = (app) => { 
      setSelectedAppointment(null); 
      setPendingPatient(app); 
      showToast(`Επιλέξτε νέα ώρα για: ${app.petName}`, "info"); 
  };
  
  const handleSelectEvent = (event) => { if (event.isAppointment) setSelectedAppointment(event); };
  const handleCloseQuickView = () => setSelectedAppointment(null);
  const handleGoToDetails = (app) => { navigate(`/vet/my-appointments/${app.id}`, { state: { appointment: app } }); };

  return {
    appointments, availabilityEvents, currentDate, view, is12Hour, showAvailabilityLayer, 
    showModal, selectedSlot, selectedAppointment, saveError, uiMessage,
    calendarMin, calendarMax, pendingPatient, setPendingPatient, showToast,
    setCurrentDate, setView, setIs12Hour, setShowAvailabilityLayer, setSelectedSlot, setShowModal, closeToast,
    handleSelectSlot, handleManualNewAppointment, handleSaveAppointment, handleSelectEvent, isWithinOperatingHours,
    handleCloseQuickView, handleCancelAppointment, handleDeleteAppointment, handleConfirmAppointment, handleRescheduleClick, handleGoToDetails
  };
};