import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { Calendar as CalendarIcon, User, FileText, AlertCircle, PawPrint, Dog, Cat, Syringe, Stethoscope, Scissors, X } from 'lucide-react';
import 'moment/locale/el';

const AppointmentModal = ({ isOpen, onClose, onSave, selectedSlot, apiError, prefillData }) => {
  // Αν υπάρχει prefillData.id σημαίνει ότι επεξεργαζόμαστε υπάρχον (ή επαναπρογραμματισμό)
  const isEditMode = !!prefillData?.id || !!prefillData?.vetId; // vetId υπάρχει και στο pendingPatient

  const [formData, setFormData] = useState({
    date: '', startTime: '', endTime: '',
    ownerName: '', ownerSurname: '',
    petType: '', petName: '', petMicrochip: '',
    visitType: '', comments: ''
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (isOpen && selectedSlot) {
      const startMoment = moment(selectedSlot.start);
      const endMoment = moment(selectedSlot.end);

      setFormData({
        date: startMoment.format('YYYY-MM-DD'),
        startTime: startMoment.format('HH:mm'),
        endTime: endMoment.format('HH:mm'),

        // Αν είναι επαναπρογραμματισμός, παίρνουμε τα στοιχεία, αλλιώς κενά
        ownerName: prefillData?.details?.ownerName || prefillData?.ownerName || '',
        ownerSurname: prefillData?.details?.ownerSurname || prefillData?.ownerSurname || '',
        petType: prefillData?.details?.petType || prefillData?.petType || '',
        petName: prefillData?.petName || '',
        petMicrochip: prefillData?.details?.petMicrochip || prefillData?.petMicrochip || '',
        visitType: prefillData?.type || prefillData?.visitType || '',
        comments: prefillData?.details?.comments || prefillData?.comments || ''
      });
      setErrors({});
      setFormError(null);
    }
  }, [isOpen, selectedSlot, prefillData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      
      // Αυτόματη αλλαγή διάρκειας σε 3 ώρες για χειρουργεία
      if (name === 'visitType' && value === 'surgery' && updated.startTime) {
        const startMoment = moment(`${updated.date || moment().format('YYYY-MM-DD')}T${updated.startTime}`);
        updated.endTime = startMoment.add(3, 'hours').format('HH:mm');
      } else if (name === 'startTime' && updated.visitType === 'surgery' && value) {
        const startMoment = moment(`${updated.date || moment().format('YYYY-MM-DD')}T${value}`);
        updated.endTime = startMoment.add(3, 'hours').format('HH:mm');
      }
      
      return updated;
    });
    
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.date) newErrors.date = true;
    if (!formData.startTime) newErrors.startTime = true;
    if (!formData.endTime) newErrors.endTime = true;
    if (!formData.ownerSurname.trim()) newErrors.ownerSurname = true;
    if (!formData.visitType) newErrors.visitType = true;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      // Επιβεβαίωση Επαναπρογραμματισμού (αν ζητήθηκε εδώ ή στο hook)
      // Εδώ στέλνουμε τα data, το hook θα κάνει το confirm αν χρειαστεί
      const finalStart = moment(`${formData.date}T${formData.startTime}`).toDate();
      const finalEnd = moment(`${formData.date}T${formData.endTime}`).toDate();

      onSave({
        ...formData,
        start: finalStart,
        end: finalEnd,
        id: prefillData?.id // Αν υπάρχει ID, είναι update/reschedule
      });
    } else {
      setFormError("Συμπληρώστε τα υποχρεωτικά πεδία.");
    }
  };

  // Βοηθητικό στυλ για κλειδωμένα πεδία
  const lockedStyle = { backgroundColor: '#f3f4f6', color: '#6b7280', cursor: 'not-allowed', borderColor: '#e5e7eb' };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.modalTitle}>{isEditMode ? 'Επαναπρογραμματισμός' : 'Νέο Ραντεβού'}</h2>
          <button onClick={onClose} style={styles.closeX}><X size={24} /></button>
        </div>

        {(formError || apiError) && (<div style={styles.errorBanner}><AlertCircle size={18} /><span>{formError || apiError}</span></div>)}

        <div style={styles.scrollableContent}>
          {/* 1. Χρόνος (Πάντα επεξεργάσιμος) */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><CalendarIcon size={18} /> Χρόνος Ραντεβού</h3>
            <div style={styles.gridRow}>
              <div style={styles.inputGroup}><label style={styles.label}>Ημερομηνία</label><input type="date" name="date" value={formData.date} onChange={handleChange} style={styles.input} /></div>
              <div style={styles.inputGroup}><label style={styles.label}>Έναρξη</label><input type="time" name="startTime" value={formData.startTime} onChange={handleChange} style={styles.input} /></div>
              <div style={styles.inputGroup}><label style={styles.label}>Λήξη</label><input type="time" name="endTime" value={formData.endTime} onChange={handleChange} style={styles.input} /></div>
            </div>
          </div>

          {/* 2. Ιδιοκτήτης (Κλειδωμένο αν Edit) */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><User size={18} /> Στοιχεία Ιδιοκτήτη</h3>
            <div style={styles.gridRow}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Όνομα</label>
                <input name="ownerName" value={formData.ownerName} onChange={handleChange} readOnly={isEditMode} style={{ ...styles.input, ...(isEditMode ? lockedStyle : {}) }} />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Επώνυμο {isEditMode ? '' : '*'}</label>
                <input name="ownerSurname" value={formData.ownerSurname} onChange={handleChange} readOnly={isEditMode} style={{ ...styles.input, ...(isEditMode ? lockedStyle : {}), borderColor: errors.ownerSurname ? '#ef4444' : '#d1d5db' }} />
              </div>
            </div>
          </div>

          {/* 3. Κατοικίδιο (Κλειδωμένο αν Edit) */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><PawPrint size={18} /> Στοιχεία Κατοικιδίου</h3>
            {/* Αν είναι edit, δείχνουμε απλά κείμενο ή κλειδωμένα inputs αντί για radio buttons */}
            {isEditMode ? (
              <div style={styles.gridRow}>
                <div style={styles.inputGroup}><label style={styles.label}>Είδος</label><input value={formData.petType === 'dog' ? 'Σκύλος' : 'Γάτα'} readOnly style={{ ...styles.input, ...lockedStyle }} /></div>
                <div style={styles.inputGroup}><label style={styles.label}>Όνομα</label><input value={formData.petName} readOnly style={{ ...styles.input, ...lockedStyle }} /></div>
              </div>
            ) : (
              <>
                <div style={styles.radioGroup}>
                  <label style={{ ...styles.radioCard, ...(formData.petType === 'dog' ? styles.radioCardSelected : {}) }}><input type="radio" name="petType" value="dog" checked={formData.petType === 'dog'} onChange={handleChange} style={styles.hiddenRadio} /> <Dog size={16} /> Σκύλος</label>
                  <label style={{ ...styles.radioCard, ...(formData.petType === 'cat' ? styles.radioCardSelected : {}) }}><input type="radio" name="petType" value="cat" checked={formData.petType === 'cat'} onChange={handleChange} style={styles.hiddenRadio} /> <Cat size={16} /> Γάτα</label>
                </div>
                <div style={{ ...styles.gridRow, marginTop: '10px' }}>
                  <div style={styles.inputGroup}><label style={styles.label}>Όνομα Ζώου</label><input name="petName" value={formData.petName} onChange={handleChange} style={styles.input} /></div>
                  <div style={styles.inputGroup}><label style={styles.label}>Microchip</label><input name="petMicrochip" value={formData.petMicrochip} onChange={handleChange} style={styles.input} /></div>
                </div>
              </>
            )}
          </div>

          {/* 4. Είδος Επίσκεψης (Κλειδωμένο αν Edit - συνήθως ο γιατρός αλλάζει μόνο ώρα, αλλά αν θέλετε να αλλάζει και υπηρεσία αφαιρέστε το readOnly) */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}><FileText size={18} /> Λόγος Επίσκεψης {isEditMode ? '' : '*'}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', opacity: isEditMode ? 0.8 : 1, pointerEvents: isEditMode ? 'none' : 'auto' }}>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'vaccine' ? styles.visitOptionSelected : {}) }}><input type="radio" name="visitType" value="vaccine" checked={formData.visitType === 'vaccine'} onChange={handleChange} style={styles.hiddenRadio} /><div style={styles.visitIconBox}><Syringe size={16} /></div><span>Εμβολιασμός</span></label>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'exam' ? styles.visitOptionSelected : {}) }}><input type="radio" name="visitType" value="exam" checked={formData.visitType === 'exam'} onChange={handleChange} style={styles.hiddenRadio} /><div style={styles.visitIconBox}><Stethoscope size={16} /></div><span>Διαγνωστική Εξέταση</span></label>
              <label style={{ ...styles.visitOption, ...(formData.visitType === 'surgery' ? styles.visitOptionSelected : {}) }}><input type="radio" name="visitType" value="surgery" checked={formData.visitType === 'surgery'} onChange={handleChange} style={styles.hiddenRadio} /><div style={styles.visitIconBox}><Scissors size={16} /></div><span>Χειρουργική Επέμβαση</span></label>
            </div>
          </div>

          <div style={styles.section}>
            <label style={styles.label}>Σχόλια</label>
            <textarea name="comments" value={formData.comments} onChange={handleChange} readOnly={isEditMode} style={{ ...styles.textarea, ...(isEditMode ? lockedStyle : {}) }} />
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
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000, backdropFilter: 'blur(3px)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', borderRadius: '12px', width: '500px', maxWidth: '95%', maxHeight: '90vh', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column', border: '1px solid #e5e7eb' },
  header: { padding: '20px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: '12px 12px 0 0' },
  modalTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeX: { background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' },
  errorBanner: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '12px 24px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #fecaca' },
  scrollableContent: { padding: '24px', overflowY: 'auto', flex: 1 },
  section: { marginBottom: '24px' },
  sectionTitle: { fontSize: '0.95rem', fontWeight: '600', color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  gridRow: { display: 'flex', gap: '15px' },
  inputGroup: { flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '0.85rem', color: '#6b7280', fontWeight: '600' },
  input: { padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.95rem', outline: 'none', width: '100%', boxSizing: 'border-box', color: '#1f2937' },
  radioGroup: { display: 'flex', gap: '12px' },
  hiddenRadio: { display: 'none' },
  radioCard: { borderColor: '#e5e7eb', flex: 1, padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', fontSize: '0.95rem', color: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: '#f9fafb' },
  radioCardSelected: { borderColor: '#0ea5e9', backgroundColor: '#e0f2fe', color: '#0284c7', fontWeight: '700' },
  visitOption: { display: 'flex', alignItems: 'center', padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', cursor: 'pointer', fontSize: '0.95rem', color: '#374151', gap: '12px', backgroundColor: '#fff' },
  visitOptionSelected: { backgroundColor: '#f0fdf4', borderColor: '#22c55e', color: '#15803d', fontWeight: '600' },
  visitIconBox: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#f3f4f6', color: '#6b7280' },
  textarea: { width: '100%', height: '80px', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', resize: 'none', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', color: '#1f2937' },
  footer: { padding: '20px 24px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#f9fafb', borderRadius: '0 0 12px 12px' },
  cancelBtn: { padding: '10px 20px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'white', color: '#374151', fontWeight: '600', cursor: 'pointer' },
  saveBtn: { padding: '10px 24px', borderRadius: '6px', border: 'none', backgroundColor: '#0ea5e9', color: 'white', fontWeight: '600', cursor: 'pointer' }
};

export default AppointmentModal;