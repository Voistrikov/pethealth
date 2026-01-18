import React, { useMemo, useCallback } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/el';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Plus, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

moment.locale('el');
const localizer = momentLocalizer(moment);

const VetCalendar = ({
  appointments,
  is12Hour,
  view,
  date,
  min,
  max,
  handleSelectSlot,
  handleSelectEvent,
  handleManualNewAppointment,
  onNavigate,
  onView,
  setIs12Hour,
  isWithinOperatingHours // Αυτή η συνάρτηση έρχεται από το hook
}) => {

  // --- LOGIC: Γκριζάρισμα Κελιών ---
  const slotPropGetter = useCallback((dateValue) => {
    // 1. Γκριζάρισμα Παρελθόντος
    if (moment(dateValue).isBefore(moment())) {
      return {
        style: {
          backgroundColor: '#f3f4f6', // Light gray
          opacity: 0.6,
          cursor: 'not-allowed'
        }
      };
    }

    // 2. Γκριζάρισμα Εκτός Ωραρίου
    // Υπολογίζουμε το τέλος του slot (π.χ. +30 λεπτά) για να δούμε αν χωράει
    const checkEnd = new Date(dateValue.getTime() + 30 * 60000); // 30 mins

    if (!isWithinOperatingHours(dateValue, checkEnd)) {
      return {
        style: {
          backgroundColor: '#fafafa', // Very light gray background
          opacity: 0.5,
          cursor: 'not-allowed',
          // Προσθήκη μοτίβου (ρίγες) για να φαίνεται ξεκάθαρα ότι είναι κλειστό
          backgroundImage: 'repeating-linear-gradient(45deg, #e5e7eb 25%, transparent 25%, transparent 75%, #e5e7eb 75%, #e5e7eb)',
          backgroundSize: '10px 10px'
        }
      };
    }

    // Ανοιχτό/Διαθέσιμο -> Λευκό (default)
    return {};
  }, [isWithinOperatingHours]);

  const eventStyleGetter = (event) => {
    let backgroundColor = '#DBEAFE'; let color = '#1E40AF'; let border = '1px solid #93C5FD';

    if (event.status === 'cancelled') {
      backgroundColor = '#f1f5f9'; color = '#94a3b8'; border = '1px solid #cbd5e1';
    } else if (event.status === 'pending') {
      backgroundColor = '#fee2e2'; color = '#dc2626'; border = '1px dashed #f87171';
    } else {
      const type = event.type || event.visitType;
      if (type === 'surgery') { backgroundColor = '#DCFCE7'; color = '#166534'; border = '1px solid #86EFAC'; }
      else if (type === 'exam') { backgroundColor = '#ffedd5'; color = '#c2410c'; border = '1px solid #fdba74'; }
    }

    const isPast = moment(event.end).isBefore(moment());

    return {
      style: {
        backgroundColor, color, border, borderRadius: '4px', fontWeight: '600', fontSize: '0.75rem', zIndex: 30,
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)', padding: '1px 4px',
        textDecoration: event.status === 'cancelled' ? 'line-through' : 'none',
        opacity: event.status === 'cancelled' ? 0.7 : (isPast ? 0.5 : 1),
        filter: isPast ? 'grayscale(0.5)' : 'none'
      }
    };
  };

  const formats = useMemo(() => ({
    timeGutterFormat: (d, c, l) => l.format(d, is12Hour ? 'h:mm A' : 'HH:mm', c),
    eventTimeRangeFormat: () => null,
    dayHeaderFormat: (d, c, l) => l.format(d, 'dddd DD/MM', c),
  }), [is12Hour]);

  const CustomEvent = ({ event }) => {
    const timeRange = `${moment(event.start).format(is12Hour ? 'h:mm a' : 'HH:mm')}`;
    return (
      <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', height: '100%', width: '100%', lineHeight: '1.2' }} title={`${timeRange} - ${event.title}`}>
        <span style={{ marginRight: '4px', fontWeight: '800', fontSize: '0.75rem' }}>{timeRange}</span>
        <span>- {event.title}</span>
      </div>
    );
  };

  const CustomToolbar = (toolbar) => (
    <div style={styles.toolbarContainer}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button onClick={() => toolbar.onNavigate('TODAY')} style={styles.toolbarBtn}>Σήμερα</button>
        {/* Κουμπί Προσθήκης Ραντεβού (μπορεί να απενεργοποιηθεί αν θέλετε μόνο click-to-book) */}
        <button onClick={handleManualNewAppointment} style={styles.addBtn}><Plus size={16} /> <span className="hide-mobile">Ραντεβού</span></button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button onClick={() => toolbar.onNavigate('PREV')} style={styles.iconBtn}><ChevronLeft /></button>
        <span style={styles.dateLabel}>{toolbar.label}</span>
        <button onClick={() => toolbar.onNavigate('NEXT')} style={styles.iconBtn}><ChevronRight /></button>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button onClick={() => setIs12Hour(!is12Hour)} style={styles.toggleBtn}><Clock size={16} /> <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{is12Hour ? '12h' : '24h'}</span></button>
        <div style={styles.viewToggle}>
          {['month', 'week', 'day'].map(v => (
            <button key={v} onClick={() => toolbar.onView(v)} style={{ ...styles.viewBtn, backgroundColor: view === v ? '#fff' : 'transparent', color: view === v ? '#1f2937' : '#6b7280', boxShadow: view === v ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>{v === 'month' ? 'Μήνας' : v === 'week' ? 'Εβδ.' : 'Ημέρα'}</button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Calendar
      localizer={localizer}
      events={appointments}
      selectable={true}
      onSelectSlot={handleSelectSlot}
      onSelectEvent={handleSelectEvent}

      // Εφαρμογή του styling για τα slots
      slotPropGetter={slotPropGetter}

      eventPropGetter={eventStyleGetter}
      formats={formats}
      startAccessor="start"
      endAccessor="end"
      style={{ height: '700px' }}
      view={view}
      onView={onView}
      date={date}
      onNavigate={onNavigate}
      components={{ toolbar: CustomToolbar, event: CustomEvent }}
      min={min}
      max={max}
      step={30}
      timeslots={2}
    />
  );
};

const styles = {
  toolbarContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '10px' },
  dateLabel: { fontSize: '1.25rem', fontWeight: '700', color: '#111827', minWidth: '150px', textAlign: 'center' },
  toolbarBtn: { padding: '8px 16px', borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'white', color: '#374151', fontWeight: '600', cursor: 'pointer' },
  addBtn: { padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
  iconBtn: { background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#374151' },
  toggleBtn: { padding: '6px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'white', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', height: '36px' },
  viewToggle: { display: 'flex', backgroundColor: '#f3f4f6', padding: '4px', borderRadius: '10px', gap: '2px' },
  viewBtn: { border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' },
};

export default VetCalendar;