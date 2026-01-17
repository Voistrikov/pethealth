import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import moment from 'moment';
import 'moment/locale/el';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';

import { 
  Plus, Edit3, ChevronLeft, ChevronRight, 
  Save, Trash2, CheckCircle, XCircle, X, RotateCcw
} from 'lucide-react';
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
const DnDCalendar = withDragAndDrop(Calendar);

const VetAppointmentsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [appointments, setAppointments] = useState([]);
  const [availabilityEvents, setAvailabilityEvents] = useState([]);
  
  // State για το Cancel/Undo στο Edit Mode
  const [originalAvailability, setOriginalAvailability] = useState([]);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week');
  
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [prefillData, setPrefillData] = useState(null);

  const [isEditingAvailability, setIsEditingAvailability] = useState(false);
  const [uiMessage, setUiMessage] = useState(null); 

  const showToast = (text, type = 'success') => {
    setUiMessage({ text, type });
    setTimeout(() => setUiMessage(null), 3000);
  };

  // --- 1. Fetch Data ---
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const resApps = await fetch('http://localhost:5000/appointments');
        const dataApps = await resApps.json();
        const myAppointments = dataApps
          .filter(app => app.vetId === user.id)
          .map(app => ({
            ...app,
            start: new Date(app.start),
            end: new Date(app.end),
            isAppointment: true
          }));
        setAppointments(myAppointments);

        const initialAvailability = [
            {
                id: 'av_1',
                title: 'Διαθέσιμο',
                start: new Date(new Date().setHours(10, 0, 0, 0)),
                end: new Date(new Date().setHours(14, 0, 0, 0)),
                type: 'availability_slot'
            }
        ];
        setAvailabilityEvents(initialAvailability);

      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, [user]);

  // --- 2. Logic Helpers ---

  const isWithinOperatingHours = useCallback((start, end) => {
    if (!user || !user.vet_details || !user.vet_details.operating_hours) return true;
    
    const dayNameMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNameMap[start.getDay()];
    const shifts = user.vet_details.operating_hours[dayName];

    if (!shifts || shifts.length === 0) return false;

    const toDecimal = (date) => date.getHours() + date.getMinutes() / 60;
    const strToDecimal = (str) => {
        const [h, m] = str.split(':').map(Number);
        return h + m/60;
    };

    const sDec = toDecimal(start);
    const eDec = toDecimal(end);

    return shifts.some(shift => {
        const shiftStart = strToDecimal(shift.start);
        const shiftEnd = strToDecimal(shift.end);
        // Χρήση μικρής ανοχής (epsilon) για float comparisons
        return sDec >= shiftStart - 0.01 && eDec <= shiftEnd + 0.01;
    });
  }, [user]);

  const hasAppointmentOverlap = useCallback((start, end) => {
    return appointments.some(app => {
        if (app.status === 'cancelled') return false;
        return (start < app.end && end > app.start);
    });
  }, [appointments]);

  // --- ΝΕΟ: Αλγόριθμος εύρεσης πρώτης διαθέσιμης ώρας ---
  const findFirstAvailableSlot = () => {
      // Στρογγυλοποίηση στο επόμενο 30λεπτο από τώρα
      let searchTime = new Date();
      const remainder = searchTime.getMinutes() % 30;
      searchTime.setMinutes(searchTime.getMinutes() + (30 - remainder), 0, 0);

      // Ψάχνουμε για τις επόμενες 7 ημέρες
      for (let i = 0; i < 7 * 24 * 2; i++) { // 7 μέρες * 24 ώρες * 2 slots ανά ώρα
          const endSearchTime = new Date(searchTime.getTime() + 30 * 60000);

          // 1. Έλεγχος αν είναι ανοιχτά
          const isOpen = isWithinOperatingHours(searchTime, endSearchTime);
          
          // 2. Έλεγχος αν είναι ελεύθερο από ραντεβού
          const isFree = !hasAppointmentOverlap(searchTime, endSearchTime);

          if (isOpen && isFree) {
              return { start: searchTime, end: endSearchTime };
          }

          // Προχώρα 30 λεπτά
          searchTime = endSearchTime;
      }
      return null; // Δεν βρέθηκε τίποτα
  };

  const mergeAvailabilityEvents = (events) => {
      if (events.length === 0) return [];
      const sorted = [...events].sort((a, b) => a.start - b.start);
      const merged = [sorted[0]];
      for (let i = 1; i < sorted.length; i++) {
          const current = sorted[i];
          const lastMerged = merged[merged.length - 1];
          if (current.start < lastMerged.end) {
              lastMerged.end = new Date(Math.max(lastMerged.end, current.end));
          } else {
              merged.push(current);
          }
      }
      return merged;
  };

  // --- 3. Handlers ---

  // --- ΝΕΟ: Χειρισμός Edit Mode (Είσοδος / Αποθήκευση / Ακύρωση) ---
  const startEditing = () => {
      // Κρατάμε backup για το Cancel
      setOriginalAvailability([...availabilityEvents]);
      setIsEditingAvailability(true);
      setUiMessage(null);
  };

  const saveEditing = () => {
      // Εδώ θα γινόταν το API call για αποθήκευση
      setIsEditingAvailability(false);
      showToast("Η διαθεσιμότητα ενημερώθηκε!");
  };

  const cancelEditing = () => {
      // Επαναφορά από το backup
      setAvailabilityEvents(originalAvailability);
      setIsEditingAvailability(false);
      showToast("Οι αλλαγές ακυρώθηκαν", "neutral");
  };

  // --- ΝΕΟ: Χειρισμός Κουμπιού "Προσθήκη Ραντεβού" ---
  const handleManualAddClick = () => {
      const now = new Date();
      // Στρογγυλοποίηση στο επόμενο 15λεπτο
      const remainder = now.getMinutes() % 15;
      now.setMinutes(now.getMinutes() + (remainder === 0 ? 0 : 15 - remainder), 0, 0);
      let end = new Date(now.getTime() + 30 * 60000);

      // Έλεγχος αν η τρέχουσα ώρα είναι προβληματική
      const isClosed = !isWithinOperatingHours(now, end);
      const isTaken = hasAppointmentOverlap(now, end);

      if (isClosed || isTaken) {
          const smartSlot = findFirstAvailableSlot();
          if (smartSlot) {
              // Βρέθηκε καλύτερη ώρα -> Χρησιμοποίησε αυτή
              handleSelectSlot(smartSlot);
              showToast(`Προτάθηκε η πρώτη διαθέσιμη ώρα: ${moment(smartSlot.start).format('DD/MM HH:mm')}`, "success");
              return;
          } else {
              showToast("Δεν βρέθηκε διαθέσιμη ώρα τις επόμενες 7 ημέρες.", "error");
              // Fallback στο τώρα, παρόλο που είναι κλειστά (για να δει ο χρήστης το modal)
          }
      }

      // Αν όλα καλά ή δεν βρέθηκε smart slot, άνοιξε με την τρέχουσα
      handleSelectSlot({ start: now, end: end });
  };


  const handleSelectSlot = ({ start, end }) => {
    if (isEditingAvailability) {
        if (!isWithinOperatingHours(start, end)) return;
        const newSlot = {
            id: `av_${Date.now()}`,
            title: '',
            start,
            end,
            type: 'availability_slot'
        };
        setAvailabilityEvents(prev => mergeAvailabilityEvents([...prev, newSlot]));
        return;
    }

    // Για το Modal Ραντεβού: Ακόμα κι αν είναι κλειστά, αφήνουμε το Modal να ανοίξει
    // αλλά κάνουμε validate εκεί. Το Smart Search γίνεται ΜΟΝΟ στο κουμπί "Προσθήκη".
    // Αν ο χρήστης κάνει κλικ στο ημερολόγιο σε "κλειστή" ώρα, θα πάρει toast.
    
    if (!isWithinOperatingHours(start, end)) {
        showToast("Το ιατρείο είναι κλειστό αυτή την ώρα.", "error");
        return;
    }
    if (hasAppointmentOverlap(start, end)) {
        showToast("Υπάρχει ήδη ραντεβού εδώ.", "error");
        return;
    }

    setSaveError(null);
    setSelectedSlot({ start, end });
    setPrefillData(null);
    setShowModal(true);
  };

  const onEventResizeOrDrop = ({ event, start, end }) => {
      if (!isEditingAvailability || event.type !== 'availability_slot') return;
      if (!isWithinOperatingHours(start, end)) return;

      setAvailabilityEvents(prev => {
          const filtered = prev.filter(e => e.id !== event.id);
          const updatedEvent = { ...event, start, end };
          return mergeAvailabilityEvents([...filtered, updatedEvent]);
      });
  };

  const handleSelectEvent = (event) => {
      if (isEditingAvailability && event.type === 'availability_slot') {
          setAvailabilityEvents(prev => prev.filter(e => e.id !== event.id));
      }
  };

  const handleAddFullDay = (date) => {
    if (!user || !user.vet_details) return;
    const dayNameMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNameMap[date.getDay()];
    const shifts = user.vet_details.operating_hours[dayName];
    if (!shifts || shifts.length === 0) return;

    const newSlots = shifts.map(shift => {
        const [sh, sm] = shift.start.split(':').map(Number);
        const [eh, em] = shift.end.split(':').map(Number);
        const s = new Date(date); s.setHours(sh, sm, 0, 0);
        const e = new Date(date); e.setHours(eh, em, 0, 0);
        return { id: `av_${Date.now()}_${sh}`, title: '', start: s, end: e, type: 'availability_slot' };
    });
    setAvailabilityEvents(prev => mergeAvailabilityEvents([...prev, ...newSlots]));
  };

  const handleSaveAppointment = async (formData) => {
    if (!isWithinOperatingHours(formData.start, formData.end)) {
        setSaveError("Επιλέξατε ώρα εκτός ωραρίου."); return;
    }
    if (hasAppointmentOverlap(formData.start, formData.end)) {
        setSaveError("Υπάρχει επικάλυψη με άλλο ραντεβού."); return;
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
        details: formData, 
        isAppointment: true 
    };

    setAppointments(prev => [...prev, newEvent]);
    setShowModal(false);
    showToast("Το ραντεβού αποθηκεύτηκε!");
  };

  // --- 4. UI Components ---

  const slotPropGetter = useCallback((date) => {
    const checkEnd = new Date(date.getTime() + 30 * 60000);
    if (!isWithinOperatingHours(date, checkEnd)) {
        return { style: { backgroundColor: '#f9fafb', backgroundImage: 'repeating-linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6), repeating-linear-gradient(45deg, #f3f4f6 25%, #f9fafb 25%, #f9fafb 75%, #f3f4f6 75%, #f3f4f6)', backgroundPosition: '0 0, 10px 10px', backgroundSize: '20px 20px', opacity: 0.5, cursor: 'not-allowed' } };
    }
    return {};
  }, [isWithinOperatingHours]);

  const eventStyleGetter = (event) => {
    if (event.type === 'availability_slot') {
        return { style: { backgroundColor: '#d1fae5', border: '1px solid #10b981', boxShadow: 'none', borderRadius: '4px' } };
    }
    let backgroundColor = '#E0F2FE'; let color = '#0369A1';
    if (event.status === 'pending') { backgroundColor = '#FFE4E1'; color = '#b85c5c'; } 
    else {
      switch (event.type) {
        case 'surgery': backgroundColor = '#DCFCE7'; color = '#166534'; break;
        case 'vaccine': backgroundColor = '#DBEAFE'; color = '#1E40AF'; break;
        case 'exam': backgroundColor = '#FFEDD5'; color = '#9A3412'; break;
        default: break;
      }
    }
    return { style: { backgroundColor, color, borderRadius: '4px', border: 'none', fontSize: '0.8rem', fontWeight: '600' } };
  };

  const CustomEvent = ({ event }) => {
    if (isEditingAvailability && event.type === 'availability_slot') {
        return (
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%'}}>
                 <Trash2 size={16} color="#ef4444" style={{ cursor: 'pointer' }} />
            </div>
        );
    }
    return <span>{event.title}</span>;
  };

  const CustomDateHeader = ({ date, label }) => (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <span style={{fontWeight: 600, color: '#374151'}}>{label}</span>
          {isEditingAvailability && (
              <button onClick={(e) => { e.stopPropagation(); handleAddFullDay(date); }} title="Προσθήκη ημέρας" style={styles.plusHeaderBtn}>
                  <Plus size={14} strokeWidth={3} />
              </button>
          )}
      </div>
  );

  const CustomToolbar = (toolbar) => (
      <div style={styles.toolbarContainer}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={() => toolbar.onNavigate('TODAY')} style={styles.toolbarBtn}>Σήμερα</button>
          
          {/* Κουμπί Προσθήκης - Τώρα καλεί το handleManualAddClick */}
          {!isEditingAvailability && (
            <button onClick={handleManualAddClick} style={styles.addBtn}>
                <Plus size={18} /> Νέο Ραντεβού
            </button>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button onClick={() => toolbar.onNavigate('PREV')} style={styles.iconBtn}><ChevronLeft /></button>
          <span style={styles.dateLabel}>{toolbar.label}</span>
          <button onClick={() => toolbar.onNavigate('NEXT')} style={styles.iconBtn}><ChevronRight /></button>
        </div>
        <div style={styles.viewToggle}>
             {['month', 'week', 'day'].map(v => (
                 <button key={v} onClick={() => { setView(v); toolbar.onView(v); }}
                    style={{...styles.viewBtn, backgroundColor: view === v ? '#fff' : 'transparent', color: view === v ? '#1f2937' : '#6b7280', boxShadow: view === v ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'}}>
                     {v === 'month' ? 'Μήνας' : v === 'week' ? 'Εβδ.' : 'Ημέρα'}
                 </button>
             ))}
        </div>
      </div>
  );

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><VetNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: 'calc(100% - 250px)', position: 'relative' }}>

          <div style={styles.topSection}>
            <div style={styles.titleArea}>
              <h1 style={styles.pageTitle}>τα Ραντεβού μου</h1>
            </div>

            {/* Edit Controls */}
            {isEditingAvailability ? (
                <div style={{display: 'flex', gap: '10px'}}>
                     {/* Κουμπί Ακύρωσης */}
                    <button onClick={cancelEditing} style={styles.cancelEditBtn}>
                        <RotateCcw size={18} /> Ακύρωση
                    </button>
                    {/* Κουμπί Αποθήκευσης */}
                    <button onClick={saveEditing} style={styles.saveAvailabilityBtn}>
                        <Save size={18} /> Αποθήκευση
                    </button>
                </div>
            ) : (
                <button onClick={startEditing} style={styles.editAvailabilityBtn}>
                     <Edit3 size={18} /> Επεξεργασία
                </button>
            )}
          </div>

          <div style={{ ...styles.calendarWrapper, ...(isEditingAvailability ? styles.editingWrapper : {}) }}>
            <DnDCalendar
              localizer={localizer}
              events={isEditingAvailability ? availabilityEvents : appointments}
              resizable={isEditingAvailability}
              selectable={true}
              onEventDrop={onEventResizeOrDrop}
              onEventResize={onEventResizeOrDrop}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              slotPropGetter={slotPropGetter}
              eventPropGetter={eventStyleGetter}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '700px' }}
              view={view}
              onView={setView}
              date={currentDate}
              onNavigate={setCurrentDate}
              components={{ toolbar: CustomToolbar, event: CustomEvent, week: { header: CustomDateHeader } }}
              min={new Date(0, 0, 0, 7, 0)}
              max={new Date(0, 0, 0, 23, 0)}
              step={30}
              timeslots={2}
            />
          </div>

          {uiMessage && (
            <div style={{ ...styles.toast, ...(uiMessage.type === 'error' ? styles.toastError : uiMessage.type === 'neutral' ? styles.toastNeutral : styles.toastSuccess) }}>
                {uiMessage.type === 'error' ? <XCircle size={20} /> : <CheckCircle size={20} />}
                <span>{uiMessage.text}</span>
            </div>
          )}

          <AppointmentModal isOpen={showModal} onClose={() => setShowModal(false)} onSave={handleSaveAppointment} selectedSlot={selectedSlot} apiError={saveError} prefillData={prefillData} />
        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
  topSection: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', width: '98%' },
  pageTitle: { fontSize: '2rem', fontWeight: '800', color: '#111827', margin: 0 },
  calendarWrapper: { backgroundColor: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #f3f4f6', overflow: 'hidden', transition: 'all 0.3s ease' },
  editingWrapper: { border: '2px solid #10b981' },
  
  // Buttons
  editAvailabilityBtn: { backgroundColor: 'white', color: '#374151', border: '1px solid #d1d5db', padding: '10px 24px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },
  saveAvailabilityBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.3)' },
  cancelEditBtn: { backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', padding: '10px 24px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },

  toolbarContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap' },
  dateLabel: { fontSize: '1.25rem', fontWeight: '700', color: '#111827', minWidth: '150px', textAlign: 'center' },
  toolbarBtn: { padding: '8px 16px', borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'white', color: '#374151', fontWeight: '600', cursor: 'pointer' },
  addBtn: { padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
  iconBtn: { background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#374151' },
  viewToggle: { display: 'flex', backgroundColor: '#f3f4f6', padding: '4px', borderRadius: '10px', gap: '2px' },
  viewBtn: { border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' },
  plusHeaderBtn: { backgroundColor: '#10b981', border: 'none', borderRadius: '6px', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' },
  
  toast: { position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 9999, fontWeight: '600', fontSize: '0.95rem', backdropFilter: 'blur(8px)', animation: 'slideUp 0.3s' },
  toastSuccess: { backgroundColor: 'rgba(236, 253, 245, 0.95)', color: '#047857', border: '1px solid #a7f3d0' },
  toastError: { backgroundColor: 'rgba(254, 242, 242, 0.95)', color: '#b91c1c', border: '1px solid #fecaca' },
  toastNeutral: { backgroundColor: 'rgba(243, 244, 246, 0.95)', color: '#374151', border: '1px solid #e5e7eb' },
};

export default VetAppointmentsPage;