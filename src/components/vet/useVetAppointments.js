import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/el';

export const useVetAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [availabilityEvents, setAvailabilityEvents] = useState([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week');
  const [is12Hour, setIs12Hour] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [pendingPatient, setPendingPatient] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [uiMessage, setUiMessage] = useState(null);
  const [calendarMin, setCalendarMin] = useState(new Date(0, 0, 0, 8, 0));
  const [calendarMax, setCalendarMax] = useState(new Date(0, 0, 0, 22, 0));

  const showToast = useCallback((text, type = 'success') => {
    setUiMessage({ text, type });
    setTimeout(() => setUiMessage(null), 3000);
  }, []);

  const closeToast = () => setUiMessage(null);

  // --- Helpers ---
  const isWithinOperatingHours = useCallback((start, end) => { return true; }, [user]); 
  const isSlotAvailable = useCallback((start, end) => { return true; }, [availabilityEvents]);
  const hasAppointmentOverlap = useCallback((start, end, excludeId = null) => {
    return appointments.some(app => {
      if (app.status === 'cancelled') return false; 
      if (excludeId && app.id === excludeId) return false;
      return (start < app.end && end > app.start);
    });
  }, [appointments]);

  // --- Fetch ---
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const resApps = await fetch('http://localhost:5000/appointments');
        const dataApps = await resApps.json();
        const myAppointments = dataApps
          .filter(app => app.vetId === user.id)
          .map(app => ({ ...app, start: new Date(app.start), end: new Date(app.end), isAppointment: true }));
        setAppointments(myAppointments);
        setUsingDefaults(true);
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [user]);

  // --- ACTIONS ---

  // 1. CONFIRM
  const handleConfirmAppointment = async (id) => {
      try {
          await fetch(`http://localhost:5000/appointments/${id}`, {
              method: 'PATCH',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ status: 'confirmed' })
          });
          setAppointments(prev => prev.map(app => app.id === id ? { ...app, status: 'confirmed' } : app));
          showToast("Το ραντεβού επιβεβαιώθηκε.");
          setSelectedAppointment(null);
      } catch (err) { showToast("Σφάλμα επιβεβαίωσης.", "error"); }
  };

  // 2. CANCEL (Soft)
  const handleCancelAppointment = async (id) => {
      if (window.confirm("Θέλετε να ακυρώσετε το ραντεβού;")) {
          try {
              await fetch(`http://localhost:5000/appointments/${id}`, {
                  method: 'PATCH',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify({ status: 'cancelled' })
              });
              setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
              showToast("Το ραντεβού ακυρώθηκε.", "neutral");
              setSelectedAppointment(null);
          } catch (err) { showToast("Σφάλμα ακύρωσης.", "error"); }
      }
  };

  // 3. DELETE (Hard)
  const handleDeleteAppointment = async (id) => {
      if (!window.confirm("ΠΡΟΣΟΧΗ: Οριστική διαγραφή. Συνεχίστε;")) return;
      try {
          await fetch(`http://localhost:5000/appointments/${id}`, { method: 'DELETE' });
          setAppointments(prev => prev.filter(a => a.id !== id));
          showToast("Διαγράφηκε οριστικά.", "neutral");
          setSelectedAppointment(null);
      } catch (err) { showToast("Σφάλμα διαγραφής.", "error"); }
  };

  // 4. RESCHEDULE
  const handleRescheduleClick = (app) => {
      setSelectedAppointment(null);
      setPendingPatient(app);
      showToast(`Επιλέξτε νέα ώρα για: ${app.petName}`, "info");
  };

  // --- Modal Handlers ---
  const handleSelectSlot = ({ start, end }) => {
      setSelectedAppointment(null);
      // (Basic checks omitted for brevity)
      if (hasAppointmentOverlap(start, end, pendingPatient?.id)) { showToast("Κατειλημμένο.", "error"); return; }
      setSelectedSlot({ start, end });
      setShowModal(true);
  };

  const handleSaveAppointment = async (formData) => {
      // (Basic checks omitted)
      const status = formData.id ? 'confirmed' : 'confirmed'; // Γιατρός = confirmed
      
      try {
        if (formData.id) {
            // Update
            const updated = { ...formData, vetId: user.id, isAppointment: true, status };
            await fetch(`http://localhost:5000/appointments/${formData.id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(updated) });
            setAppointments(prev => prev.map(app => app.id === formData.id ? {...updated, start: new Date(updated.start), end: new Date(updated.end)} : app));
            showToast("Ενημερώθηκε!");
        } else {
            // Create
            const newItem = { id: String(Date.now()), vetId: user.id, ...formData, status, isAppointment: true };
            await fetch('http://localhost:5000/appointments', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(newItem) });
            setAppointments(prev => [...prev, {...newItem, start: new Date(newItem.start), end: new Date(newItem.end)}]);
            showToast("Δημιουργήθηκε!");
        }
        setShowModal(false); setSelectedAppointment(null); setPendingPatient(null);
      } catch (e) { setSaveError("Error"); }
  };

  const handleSelectEvent = (event) => { if (event.isAppointment) setSelectedAppointment(event); };
  const handleCloseQuickView = () => setSelectedAppointment(null);
  const handleManualNewAppointment = () => { /*...*/ };
  const handleGoToDetails = (app) => { navigate(`/vet/my-appointments/${app.id}`, { state: { appointment: app } }); };

  return {
    appointments, availabilityEvents, currentDate, view, is12Hour, showModal, selectedSlot, saveError, uiMessage,
    calendarMin, calendarMax, selectedAppointment, pendingPatient, setPendingPatient, showToast,
    setCurrentDate, setView, setIs12Hour,
    handleSelectSlot, handleManualNewAppointment, handleSaveAppointment, handleSelectEvent, 
    setShowModal, closeToast, isWithinOperatingHours, handleCloseQuickView, 
    handleConfirmAppointment, handleCancelAppointment, handleDeleteAppointment, handleRescheduleClick, handleGoToDetails
  };
};