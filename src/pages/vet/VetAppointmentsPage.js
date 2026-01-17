import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/el';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Plus, Edit3, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
// ΠΡΟΣΘΗΚΗ: import του useLocation
import { useLocation } from 'react-router-dom';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import { useAuth } from '../../components/AuthContext';
import AppointmentModal from '../../components/vet/AppointmentModal';
import '../../styles/SubPages.css';

moment.locale('el');
const localizer = momentLocalizer(moment);

const VetAppointmentsPage = () => {
  const { user } = useAuth();
  // ΠΡΟΣΘΗΚΗ: Hook location
  const location = useLocation();

  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week');

  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [saveError, setSaveError] = useState(null);
  // ΠΡΟΣΘΗΚΗ: State για τα δεδομένα προ-συμπλήρωσης
  const [prefillData, setPrefillData] = useState(null);

  // --- 1. Φόρτωση Ραντεβού ---
  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user) return;
      try {
        const res = await fetch('http://localhost:5000/appointments');
        const data = await res.json();

        const myAppointments = data
          .filter(app => app.vetId === user.id)
          .map(app => ({
            ...app,
            start: new Date(app.start),
            end: new Date(app.end)
          }));
        setEvents(myAppointments);
      } catch (err) {
        console.error("Error fetching appointments:", err);
      }
    };
    fetchAppointments();
  }, [user]);

  // --- ΠΡΟΣΘΗΚΗ: 2. Αυτόματο Άνοιγμα Modal αν υπάρχουν δεδομένα από πλοήγηση ---
  useEffect(() => {
    if (location.state && location.state.prefill) {
      // Υπολογισμός ώρας (επόμενο 15λεπτο)
      const now = new Date();
      const minutes = now.getMinutes();
      const remainder = minutes % 15;
      const addMinutes = remainder === 0 ? 0 : 15 - remainder;
      now.setMinutes(minutes + addMinutes, 0, 0);
      const end = new Date(now.getTime() + 30 * 60000);

      setSelectedSlot({ start: now, end: end });
      setPrefillData(location.state.prefill); // Αποθήκευση δεδομένων
      setShowModal(true);

      // Καθαρισμός state history για να μην ξανανοίγει σε refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // --- Handlers ---
  const handleSelectSlot = (slotInfo) => {
    setSaveError(null);
    setSelectedSlot(slotInfo);
    setPrefillData(null); // Καθαρισμός αν ανοίξει χειροκίνητα
    setShowModal(true);
  };

  const handleAddBtnClick = () => {
    setSaveError(null);
    const now = new Date();
    const minutes = now.getMinutes();
    const remainder = minutes % 15;
    const addMinutes = remainder === 0 ? 0 : 15 - remainder;
    now.setMinutes(minutes + addMinutes, 0, 0);
    const end = new Date(now.getTime() + 30 * 60000);

    setSelectedSlot({ start: now, end: end });
    setPrefillData(null); // Καθαρισμός αν ανοίξει χειροκίνητα
    setShowModal(true);
  };

  // --- Αποθήκευση Ραντεβού ---
  const handleSaveAppointment = async (formData) => {
    setSaveError(null);

    if (!user || !user.id) {
        setSaveError("Σφάλμα: Δεν βρέθηκε συνδεδεμένος χρήστης.");
        return;
    }

    const newEvent = {
      vetId: user.id,
      ownerId: "guest",
      petName: formData.petName,
      title: `(${formData.visitType === 'vaccine' ? 'Ε' : formData.visitType === 'surgery' ? 'Χ' : 'Δ'}) ${formData.ownerSurname}`,
      start: formData.start,
      end: formData.end,
      type: formData.visitType,
      status: 'confirmed',
      details: formData
    };

    try {
      const res = await fetch('http://localhost:5000/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent)
      });

      if (res.ok) {
        const savedEvent = await res.json();
        savedEvent.start = new Date(savedEvent.start);
        savedEvent.end = new Date(savedEvent.end);

        setEvents(prev => [...prev, savedEvent]);
        setShowModal(false);
      } else {
        setSaveError("Προέκυψε πρόβλημα κατά την αποθήκευση.");
      }
    } catch (err) {
      console.error("Error saving appointment:", err);
      setSaveError("Δεν είναι δυνατή η σύνδεση με τον διακομιστή.");
    }
  };

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3174ad';
    let color = '#333';

    if (event.status === 'pending') {
      backgroundColor = '#FFE4E1'; color = '#b85c5c';
    } else if (event.status === 'cancelled') {
      backgroundColor = '#808080'; color = 'white';
    } else {
      switch (event.type) {
        case 'surgery': backgroundColor = '#C8E6C9'; color = '#2E7D32'; break;
        case 'vaccine': backgroundColor = '#BBDEFB'; color = '#1565C0'; break;
        case 'exam': backgroundColor = '#FFE0B2'; color = '#E65100'; break;
        default: backgroundColor = '#E1F5FE'; color = '#0277BD';
      }
    }
    return { style: { backgroundColor, color, borderRadius: '4px', border: 'none', fontSize: '0.85rem', fontWeight: '600' } };
  };

  const CustomToolbar = (toolbar) => {
    const goToBack = () => toolbar.onNavigate('PREV');
    const goToNext = () => toolbar.onNavigate('NEXT');
    const goToCurrent = () => toolbar.onNavigate('TODAY');

    return (
      <div style={styles.toolbarContainer}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={goToCurrent} style={styles.toolbarBtn}>Σήμερα</button>
          <button onClick={handleAddBtnClick} style={styles.addBtn}>
            <Plus size={16} /> Προσθήκη Ραντεβού
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={goToBack} style={styles.iconBtn}><ChevronLeft /></button>
          <span style={styles.dateLabel}>{toolbar.label}</span>
          <button onClick={goToNext} style={styles.iconBtn}><ChevronRight /></button>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button style={styles.toolbarBtnOutline}> <Settings size={14} style={{ marginRight: 5 }} /> Διαθεσιμότητα</button>
          <select
            value={view}
            onChange={(e) => { setView(e.target.value); toolbar.onView(e.target.value); }}
            style={styles.viewSelect}
          >
            <option value="month">Μήνας</option>
            <option value="week">Εβδομάδα</option>
            <option value="day">Ημέρα</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><VetNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: 'calc(100% - 250px)' }}>

          <div style={styles.topSection}>
            <div style={styles.titleArea}>
              <h1 style={styles.pageTitle}>τα Ραντεβού μου</h1>
              <button style={styles.editAvailabilityBtn}>
                <Edit3 size={18} /> Επεξεργασία Διαθεσιμότητας
              </button>
            </div>

            <div style={styles.legendBox}>
              <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#FFE4E1', border: '1px solid #ffcccb' }}></span> Εκκρεμεί Επιβεβαίωση</div>
              <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#808080' }}></span> Ακυρωμένο</div>
              <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#C8E6C9' }}></span> Επιβεβαιωμένο - (Χ) Επέμβαση</div>
              <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#BBDEFB' }}></span> Επιβεβαιωμένο - (Ε) Εμβολιασμός</div>
              <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#FFE0B2' }}></span> Επιβεβαιωμένο - (Δ) Διαγνωστική Εξέταση</div>
            </div>
          </div>

          <div style={styles.calendarWrapper}>
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '700px' }}
              view={view}
              onView={setView}
              date={currentDate}
              onNavigate={setCurrentDate}
              eventPropGetter={eventStyleGetter}
              components={{ toolbar: CustomToolbar }}
              selectable={true}
              onSelectSlot={handleSelectSlot}
              min={new Date(0, 0, 0, 7, 0)}
              max={new Date(0, 0, 0, 23, 0)}
              step={30}
              timeslots={2}
            />
          </div>

          <AppointmentModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            onSave={handleSaveAppointment}
            selectedSlot={selectedSlot}
            apiError={saveError}
            prefillData={prefillData} // Πέρασμα των δεδομένων στο Modal
          />

        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
  topSection: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px', flexWrap: 'wrap', gap: '20px', marginTop: '10px', marginLeft: '10px', width: '1200px' },
  titleArea: { display: 'flex', flexDirection: 'column', gap: '40px' },
  calendarWrapper: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e0e0e0', overflow: 'hidden', marginRight: '50px' },
  pageTitle: { fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', margin: 0, fontFamily: 'Segoe UI' },
  editAvailabilityBtn: { backgroundColor: '#2D9CDB', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '30px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', boxShadow: '0 4px 10px rgba(45, 156, 219, 0.2)', width: 'fit-content' },
  legendBox: { backgroundColor: 'white', padding: '15px 20px', borderRadius: '12px', border: '1px solid #eee', boxShadow: '0 2px 8px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '280px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#555', fontWeight: '500' },
  dot: { width: '12px', height: '12px', borderRadius: '50%', display: 'inline-block' },
  toolbarContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #eee', flexWrap: 'wrap', gap: '10px' },
  dateLabel: { fontSize: '1.5rem', fontWeight: '600', color: '#444' },
  toolbarBtn: { padding: '8px 16px', borderRadius: '20px', border: '1px solid #ccc', backgroundColor: 'white', cursor: 'pointer', fontWeight: '500', color: '#555' },
  toolbarBtnOutline: { padding: '8px 16px', borderRadius: '20px', border: '1px solid #555', backgroundColor: 'transparent', cursor: 'pointer', fontWeight: '500', color: '#555', display: 'flex', alignItems: 'center' },
  addBtn: { padding: '8px 16px', borderRadius: '20px', border: 'none', backgroundColor: '#27AE60', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' },
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#555', display: 'flex', alignItems: 'center' },
  viewSelect: { padding: '8px 12px', borderRadius: '20px', border: '1px solid #ccc', outline: 'none', cursor: 'pointer', fontSize: '0.9rem', backgroundColor: 'white' }
};

export default VetAppointmentsPage;