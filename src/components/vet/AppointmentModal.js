import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { Calendar as CalendarIcon, User, FileText, AlertCircle, PawPrint, Dog, Cat, Syringe, Stethoscope, Scissors } from 'lucide-react';
import 'moment/locale/el';

const AppointmentModal = ({ isOpen, onClose, onSave, selectedSlot, apiError, prefillData }) => {
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    ownerName: '',
    ownerSurname: '',
    petType: '',
    petName: '',
    petMicrochip: '',
    visitType: '',
    comments: ''
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);

  // Helper: Στρογγυλοποίηση στο πλησιέστερο 15λεπτο
  const roundToNearest15 = (dateObj) => {
    const m = moment(dateObj);
    const minutes = m.minutes();
    const roundedMinutes = Math.round(minutes / 15) * 15;
    return m.clone().minutes(roundedMinutes).seconds(0);
  };

  // Helper: Στρογγυλοποίηση string ώρας (HH:mm)
  const roundTimeString = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    let totalMinutes = h * 60 + m;

    const remainder = totalMinutes % 15;
    if (remainder === 0) return timeStr;

    if (remainder >= 8) totalMinutes += (15 - remainder);
    else totalMinutes -= remainder;

    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;

    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
  };

  // Αρχικοποίηση φόρμας
  useEffect(() => {
    if (isOpen && selectedSlot) {
      const startMoment = roundToNearest15(selectedSlot.start);
      const endMoment = startMoment.clone().add(30, 'minutes');

      setFormData({
        date: startMoment.format('YYYY-MM-DD'),
        startTime: startMoment.format('HH:mm'),
        endTime: endMoment.format('HH:mm'),

        ownerName: prefillData?.ownerName || '',
        ownerSurname: prefillData?.ownerSurname || '',
        petType: prefillData?.petType || '',
        petName: prefillData?.petName || '',
        petMicrochip: prefillData?.petMicrochip || '',

        visitType: '',
        comments: ''
      });
      setErrors({});
      setFormError(null);
    }
  }, [isOpen, selectedSlot, prefillData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      if (name === 'startTime' && value) {
        const m = moment(`2000-01-01T${value}`);
        if (m.isValid()) {
          const endM = m.add(30, 'minutes');
          newData.endTime = endM.format('HH:mm');
        }
      }
      return newData;
    });

    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    if (formError) setFormError(null);
  };

  const handleTimeBlur = (e) => {
    const { name, value } = e.target;
    if (!value) return;

    const roundedTime = roundTimeString(value);

    setFormData(prev => {
      const newData = { ...prev, [name]: roundedTime };
      if (name === 'startTime') {
        const m = moment(`2000-01-01T${roundedTime}`);
        if (m.isValid()) {
          newData.endTime = m.add(30, 'minutes').format('HH:mm');
        }
      }
      return newData;
    });
  };

  const validate = () => {
    const newErrors = {};
    const now = moment();

    if (!formData.date) newErrors.date = true;
    if (!formData.startTime) newErrors.startTime = true;
    if (!formData.endTime) newErrors.endTime = true;
    if (!formData.ownerSurname.trim()) newErrors.ownerSurname = true;
    if (!formData.petType) newErrors.petType = true;
    if (!formData.visitType) newErrors.visitType = true;

    const selectedStart = moment(`${formData.date}T${formData.startTime}`);

    if (selectedStart.isValid() && selectedStart.isBefore(now)) {
      setFormError("Η ημερομηνία ή η ώρα δεν είναι έγκυρη (βρίσκεται στο παρελθόν).");
      newErrors.date = true;
      newErrors.startTime = true;
    }
    else if (Object.keys(newErrors).length > 0) {
      setFormError("Παρακαλώ συμπληρώστε τα υποχρεωτικά πεδία.");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && !selectedStart.isBefore(now);
  };

  const handleSubmit = () => {
    if (validate()) {
      const finalStart = moment(`${formData.date}T${formData.startTime}`).toDate();
      const finalEnd = moment(`${formData.date}T${formData.endTime}`).toDate();

      onSave({
        ...formData,
        start: finalStart,
        end: finalEnd
      });
    }
  };

  // Boolean flags για το αν είναι κλειδωμένα τα πεδία
  const isPetTypeLocked = !!prefillData?.petType;
  const isMicrochipLocked = !!prefillData?.petMicrochip;
  const isPetNameLocked = !!prefillData?.petName;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        <div style={styles.header}>
          <h2 style={styles.modalTitle}>Προγραμματισμός Επίσκεψης</h2>
          <button onClick={onClose} style={styles.closeX}>&times;</button>
        </div>

        {(formError || apiError) && (
          <div style={styles.errorBanner}>
            <AlertCircle size={18} />
            <span>{formError || apiError}</span>
          </div>
        )}

        <div style={styles.scrollableContent}>

          {/* 1. Χρόνος */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><CalendarIcon size={18} /> Χρόνος Ραντεβού</h3>
            <div style={styles.gridRow}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Ημερομηνία</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  style={{ ...styles.input, borderColor: errors.date ? '#ef4444' : '#e5e7eb' }}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Έναρξη</label>
                <input
                  type="time"
                  step="900"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  onBlur={handleTimeBlur}
                  style={{ ...styles.input, borderColor: errors.startTime ? '#ef4444' : '#e5e7eb' }}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Λήξη</label>
                <input
                  type="time"
                  step="900"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  onBlur={handleTimeBlur}
                  style={{ ...styles.input, borderColor: errors.endTime ? '#ef4444' : '#e5e7eb' }}
                />
              </div>
            </div>
          </div>

          {/* 2. Ιδιοκτήτης */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><User size={18} /> Στοιχεία Ιδιοκτήτη</h3>
            <div style={styles.gridRow}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Όνομα</label>
                <input name="ownerName" value={formData.ownerName} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Επώνυμο <span style={styles.required}>*</span></label>
                <input
                  name="ownerSurname"
                  value={formData.ownerSurname}
                  onChange={handleChange}
                  style={{ ...styles.input, borderColor: errors.ownerSurname ? '#ef4444' : '#e5e7eb' }}
                />
              </div>
            </div>
          </div>

          {/* 3. Κατοικίδιο */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><PawPrint size={18} /> Στοιχεία Κατοικιδίου <span style={styles.required}>*</span></h3>
            <div style={styles.radioGroup}>
              {/* ΤΡΟΠΟΠΟΙΗΣΗ: Προσθήκη disabled και στυλ κλειδώματος */}
              <label style={{
                ...styles.radioCard,
                ...(formData.petType === 'dog' ? styles.radioCardSelected : {}),
                ...(isPetTypeLocked ? styles.disabledRadio : {})
              }}>
                <input
                  type="radio"
                  name="petType"
                  value="dog"
                  checked={formData.petType === 'dog'}
                  onChange={handleChange}
                  disabled={isPetTypeLocked} // Κλείδωμα
                  style={styles.hiddenRadio}
                />
                <Dog size={16} /> Σκύλος
              </label>
              <label style={{
                ...styles.radioCard,
                ...(formData.petType === 'cat' ? styles.radioCardSelected : {}),
                ...(isPetTypeLocked ? styles.disabledRadio : {})
              }}>
                <input
                  type="radio"
                  name="petType"
                  value="cat"
                  checked={formData.petType === 'cat'}
                  onChange={handleChange}
                  disabled={isPetTypeLocked} // Κλείδωμα
                  style={styles.hiddenRadio}
                />
                <Cat size={16} /> Γάτα
              </label>
            </div>
            {errors.petType && <span style={styles.errorText}>Παρακαλώ επιλέξτε είδος</span>}

            <div style={{ ...styles.gridRow, marginTop: '10px' }}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Όνομα Ζώου</label>
                <input
                  name="petName"
                  value={formData.petName}
                  onChange={handleChange}
                  readOnly={isPetNameLocked} 
                  style={{
                    ...styles.input,
                    ...(isPetNameLocked ? styles.readOnlyInput : {}) 
                  }}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Microchip</label>
                {/* ΤΡΟΠΟΠΟΙΗΣΗ: Προσθήκη readOnly και στυλ κλειδώματος */}
                <input
                  name="petMicrochip"
                  value={formData.petMicrochip}
                  onChange={handleChange}
                  readOnly={isMicrochipLocked} // Κλείδωμα
                  style={{
                    ...styles.input,
                    ...(isMicrochipLocked ? styles.readOnlyInput : {})
                  }}
                />
              </div>
            </div>
          </div>

          {/* 4. Επίσκεψη */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><FileText size={18} /> Λόγος Επίσκεψης <span style={styles.required}>*</span></h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'vaccine' ? styles.visitOptionSelected : {}) }}>
                <input type="radio" name="visitType" value="vaccine" checked={formData.visitType === 'vaccine'} onChange={handleChange} style={styles.hiddenRadio} />
                <div style={styles.visitIconBox}><Syringe size={16} /></div>
                <span>Εμβολιασμός</span>
              </label>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'exam' ? styles.visitOptionSelected : {}) }}>
                <input type="radio" name="visitType" value="exam" checked={formData.visitType === 'exam'} onChange={handleChange} style={styles.hiddenRadio} />
                <div style={styles.visitIconBox}><Stethoscope size={16} /></div>
                <span>Διαγνωστική Εξέταση</span>
              </label>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'surgery' ? styles.visitOptionSelected : {}) }}>
                <input type="radio" name="visitType" value="surgery" checked={formData.visitType === 'surgery'} onChange={handleChange} style={styles.hiddenRadio} />
                <div style={styles.visitIconBox}><Scissors size={16} /></div>
                <span>Χειρουργική Επέμβαση</span>
              </label>
            </div>
            {errors.visitType && <span style={styles.errorText}>Επιλέξτε λόγο επίσκεψης</span>}
          </div>

          {/* 5. Σχόλια */}
          <div style={styles.section}>
            <label style={styles.label}>Σχόλια / Σημειώσεις</label>
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Προσθέστε επιπλέον πληροφορίες..."
            />
          </div>
        </div>

        <div style={styles.footer}>
          <button onClick={onClose} style={styles.cancelBtn}>Ακύρωση</button>
          <button onClick={handleSubmit} style={styles.saveBtn}>Αποθήκευση</button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000,
    backdropFilter: 'blur(3px)',
    display: 'flex', justifyContent: 'center', alignItems: 'center'
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    width: '500px',
    maxWidth: '95%',
    maxHeight: '90vh',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    display: 'flex', flexDirection: 'column',
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    border: '1px solid #e5e7eb'
  },
  header: {
    padding: '20px 24px',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: '12px 12px 0 0'
  },
  modalTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeX: { background: 'none', border: 'none', fontSize: '1.8rem', cursor: 'pointer', color: '#9ca3af', lineHeight: 0.8 },
  errorBanner: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '12px 24px',
    fontSize: '0.9rem',
    display: 'flex', alignItems: 'center', gap: '8px',
    borderBottom: '1px solid #fecaca',
    fontWeight: '500'
  },
  scrollableContent: { padding: '24px', overflowY: 'auto', flex: 1 },
  section: { marginBottom: '24px' },
  sectionTitle: { fontSize: '0.95rem', fontWeight: '600', color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  gridRow: { display: 'flex', gap: '15px' },
  inputGroup: { flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '0.85rem', color: '#6b7280', fontWeight: '600' },
  required: { color: '#ef4444', marginLeft: '2px' },
  input: { padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s', width: '100%', boxSizing: 'border-box', color: '#1f2937', backgroundColor: '#fff' },
  // ΝΕΟ STYLE: Γκριζαρισμένο Input
  readOnlyInput: { backgroundColor: '#f3f4f6', color: '#6b7280', cursor: 'not-allowed', borderColor: '#e5e7eb' },

  radioGroup: { display: 'flex', gap: '12px' },
  hiddenRadio: { display: 'none' },
  radioCard: { flex: 1, padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', fontSize: '0.95rem', color: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s', backgroundColor: '#f9fafb' },
  radioCardSelected: { borderColor: '#0ea5e9', backgroundColor: '#e0f2fe', color: '#0284c7', fontWeight: '700', boxShadow: '0 2px 4px rgba(14, 165, 233, 0.1)' },
  // ΝΕΟ STYLE: Απενεργοποιημένο Radio
  disabledRadio: { opacity: 0.6, cursor: 'not-allowed', pointerEvents: 'none' },

  visitOption: { display: 'flex', alignItems: 'center', padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', cursor: 'pointer', fontSize: '0.95rem', color: '#374151', gap: '12px', transition: 'all 0.2s', backgroundColor: '#fff' },
  visitOptionSelected: { backgroundColor: '#f0fdf4', borderColor: '#22c55e', color: '#15803d', fontWeight: '600', boxShadow: '0 2px 4px rgba(34, 197, 94, 0.1)' },
  visitIconBox: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#f3f4f6', color: '#6b7280' },
  textarea: { width: '100%', height: '80px', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', resize: 'none', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', color: '#1f2937' },
  errorText: { fontSize: '0.8rem', color: '#ef4444', marginTop: '4px', display: 'block', fontWeight: '500' },
  footer: { padding: '20px 24px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#f9fafb', borderRadius: '0 0 12px 12px' },
  cancelBtn: { padding: '10px 20px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'white', color: '#374151', fontWeight: '600', cursor: 'pointer', fontSize: '0.95rem', transition: 'background 0.2s' },
  saveBtn: { padding: '10px 24px', borderRadius: '6px', border: 'none', backgroundColor: '#0ea5e9', color: 'white', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(14, 165, 233, 0.4)', fontSize: '0.95rem', transition: 'transform 0.1s' }
};

export default AppointmentModal;