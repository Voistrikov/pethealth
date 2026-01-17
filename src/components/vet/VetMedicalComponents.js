import React, { useState } from 'react';
import { Plus, Check, X, Edit2, Trash2, Eraser, AlertCircle } from 'lucide-react';

// --- Helper: Μετατροπή σε ISO (YYYY-MM-DD) ---
const toISODate = (dateStr) => {
  if (!dateStr) return "";
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;

  if (dateStr.includes('/')) {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const [d, m, y] = parts;
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }

  const greekMonths = {
    'Ιανουαρίου': '01', 'Φεβρουαρίου': '02', 'Μαρτίου': '03', 'Απριλίου': '04',
    'Μαΐου': '05', 'Ιουνίου': '06', 'Ιουλίου': '07', 'Αυγούστου': '08',
    'Σεπτεμβρίου': '09', 'Οκτωβρίου': '10', 'Νοεμβρίου': '11', 'Δεκεμβρίου': '12'
  };

  const parts = dateStr.split(' ');
  if (parts.length >= 3) {
    const day = parts[0];
    const monthName = parts[1];
    const year = parts[2];
    const month = greekMonths[monthName];
    if (month) {
      return `${year}-${month}-${day.padStart(2, '0')}`;
    }
  }
  return ""; 
};

// --- Helper: Μετατροπή σε Ελληνική Ημερομηνία ---
const toGreekDate = (dateStr) => {
    if (!dateStr) return "-";
    if (dateStr.match(/[α-ωΑ-Ω]/) || dateStr.includes('/')) return dateStr;
  
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "-";
    
    return date.toLocaleDateString('el-GR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
};

// --- Helper: Έλεγχος Έτους (+/- 50 χρόνια) - Γενικός έλεγχος ---
const isDateReasonable = (isoDate) => {
    if (!isoDate) return true; 
    const inputYear = new Date(isoDate).getFullYear();
    const currentYear = new Date().getFullYear();
    if (isNaN(inputYear)) return false;
    return inputYear >= (currentYear - 50) && inputYear <= (currentYear + 50);
};

export const MedicalTable = ({ columns, data, onUpdateList, defaultValues = {} }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [rowState, setRowState] = useState({});
  const [errors, setErrors] = useState({});

  const isDateColumn = (key) => ['date', 'next', 'birth_date'].includes(key);

  // --- Handlers ---

  const handleStartAdd = () => {
    setRowState(defaultValues);
    setIsAdding(true);
    setEditingId(null);
    setDeletingId(null);
    setErrors({});
  };

  const handleStartEdit = (row, index) => {
    setRowState(row);
    setEditingId(index);
    setIsAdding(false);
    setDeletingId(null);
    setErrors({});
  };

  const handleInputChange = (key, value) => {
    setRowState(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
        setErrors(prev => ({ ...prev, [key]: null }));
    }
  };

  const handleClearDate = (key) => {
      handleInputChange(key, "");
  };

  // --- Logic Διαγραφής ---
  const initiateDelete = (index) => {
      setDeletingId(index);
      setIsAdding(false);
      setEditingId(null);
  };

  const confirmDelete = (index) => {
      const newData = data.filter((_, i) => i !== index);
      onUpdateList(newData);
      setDeletingId(null);
  };

  const cancelDelete = () => {
      setDeletingId(null);
  };


  // --- Logic Αποθήκευσης ---
  const handleSave = () => {
    let rowToSave = { ...rowState };
    let validationErrors = {};

    // 1. Καθορισμός ΥΠΟΧΡΕΩΤΙΚΩΝ πεδίων
    const mandatoryKeys = ['date', 'vet'];

    // Ειδικοί κανόνες ανάλογα με τις στήλες
    const isVaccineTable = columns.some(col => col.key === 'product');
    if (isVaccineTable) {
        mandatoryKeys.push('product');
    }
    if (columns.some(col => col.key === 'type')) {
        mandatoryKeys.push('type');
    }
    if (!isVaccineTable && columns.some(col => col.key === 'reason')) {
        mandatoryKeys.push('reason');
    }

    // 2. Έλεγχος Υποχρεωτικών Πεδίων
    mandatoryKeys.forEach(key => {
        const columnExists = columns.some(col => col.key === key);
        if (columnExists) {
            const val = rowToSave[key];
            if (!val || val.trim() === '' || val.trim() === '-') {
                validationErrors[key] = "Υποχρεωτικό πεδίο";
            }
        }
    });

    // 3. Έλεγχοι Ημερομηνιών
    const currentIso = toISODate(rowToSave['date']);
    const nextIso = toISODate(rowToSave['next']);

    // Υπολογισμός ορίων ημερομηνίας (Σήμερα και 50 χρόνια πριν)
    const today = new Date();
    const todayISO = today.toISOString().split('T')[0]; // YYYY-MM-DD
    
    const fiftyYearsAgo = new Date();
    fiftyYearsAgo.setFullYear(today.getFullYear() - 50);
    const fiftyYearsAgoISO = fiftyYearsAgo.toISOString().split('T')[0];

    // Έλεγχος για την κύρια ημερομηνία επίσκεψης ('date')
    if (currentIso && !validationErrors['date']) {
        if (currentIso > todayISO) {
            validationErrors['date'] = "Μελλοντική ημερομηνία";
        } else if (currentIso < fiftyYearsAgoISO) {
            validationErrors['date'] = "Πολύ παλιά (>50 έτη)";
        }
    }

    // Έλεγχος για την επόμενη ημερομηνία ('next') - Αν υπάρχει
    // (Εδώ επιτρέπουμε μελλοντικές, αλλά ελέγχουμε τη λογική σειρά)
    if (nextIso && !validationErrors['next']) {
        if (!isDateReasonable(nextIso)) {
             validationErrors['next'] = "Ελέγξτε τη χρονολογία";
        }
        if (currentIso) {
            if (nextIso <= currentIso) {
                validationErrors['next'] = "Πρέπει να είναι μεταγενέστερη";
            }
        }
    }

    if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
    }

    // 4. Αποθήκευση
    columns.forEach(col => {
        if (isDateColumn(col.key)) {
            rowToSave[col.key] = rowToSave[col.key] ? toGreekDate(rowToSave[col.key]) : "";
        }
    });

    let newData = [...data];
    if (isAdding) {
      newData.push(rowToSave);
    } else {
      newData[editingId] = rowToSave;
    }
    onUpdateList(newData);
    
    setRowState({});
    setIsAdding(false);
    setEditingId(null);
    setErrors({});
  };

  const handleCancel = () => {
      setIsAdding(false);
      setEditingId(null);
      setErrors({});
  };

  // --- Render Input ---
  const renderInputCell = (col) => {
      const isDate = isDateColumn(col.key);
      const isNextDate = col.key === 'next';

      return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input
                    type={isDate ? "date" : "text"}
                    placeholder={col.label}
                    value={isDate ? toISODate(rowState[col.key]) : (rowState[col.key] || '')}
                    onChange={(e) => handleInputChange(col.key, e.target.value)}
                    style={{ 
                        width: '100%', 
                        padding: '6px',
                        border: errors[col.key] ? '1px solid #ef4444' : '1px solid #ccc',
                        backgroundColor: errors[col.key] ? '#fef2f2' : '#fff',
                        borderRadius: '4px',
                        outline: 'none',
                        fontSize: '0.9rem'
                    }}
                />
                
                {isNextDate && (
                    <button 
                        onClick={() => handleClearDate(col.key)}
                        title="Καθαρισμός"
                        style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            padding: '2px', color: '#666', display: 'flex', alignItems: 'center'
                        }}
                    >
                        <Eraser size={18} />
                    </button>
                )}
            </div>
            
            {errors[col.key] && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <AlertCircle size={12} color="#ef4444" />
                    <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '600' }}>
                        {errors[col.key]}
                    </span>
                </div>
            )}
        </div>
      );
  };

  return (
    <div className="table-wrapper">
      <table className="medical-table">
        <thead>
          <tr>
            <th style={{ width: '30px' }}>#</th>
            {columns.map((col, idx) => <th key={idx}>{col.label}</th>)}
            <th className="actions-cell" style={{ width: '120px' }}>Ενέργειες</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, rIdx) => {
            const isEditingThisRow = (editingId === rIdx);
            const isDeletingThisRow = (deletingId === rIdx);

            return (
              <tr key={rIdx} style={
                  isEditingThisRow ? { background: '#fff7ed' } : 
                  isDeletingThisRow ? { background: '#fef2f2' } : {} 
              }>
                <td>{rIdx + 1}</td>

                {columns.map((col, cIdx) => (
                  <td key={cIdx} style={{ verticalAlign: 'top' }}>
                    {isEditingThisRow ? (
                        renderInputCell(col)
                    ) : (
                        isDateColumn(col.key) ? toGreekDate(row[col.key]) : (row[col.key] || '-')
                    )}
                  </td>
                ))}

                <td className="actions-cell" style={{ verticalAlign: 'top', paddingTop: isEditingThisRow ? '5px' : '8px' }}>
                  
                  {isEditingThisRow && (
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <Check size={18} color="green" cursor="pointer" onClick={handleSave} title="Αποθήκευση" />
                      <X size={18} color="#999" cursor="pointer" onClick={handleCancel} title="Ακύρωση" />
                    </div>
                  )}

                  {isDeletingThisRow && (
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 'bold' }}>Σίγουρα;</span>
                        <Check size={18} color="#ef4444" cursor="pointer" onClick={() => confirmDelete(rIdx)} title="Ναι" />
                        <X size={18} color="#555" cursor="pointer" onClick={cancelDelete} title="Όχι" />
                    </div>
                  )}

                  {!isEditingThisRow && !isDeletingThisRow && (
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <Edit2 size={16} color="#555" cursor="pointer" onClick={() => handleStartEdit(row, rIdx)} title="Επεξεργασία" />
                      <Trash2 size={16} color="#ef4444" cursor="pointer" onClick={() => initiateDelete(rIdx)} title="Διαγραφή" />
                    </div>
                  )}
                </td>
              </tr>
            );
          })}

          {isAdding && (
            <tr style={{ backgroundColor: '#f0fdf4' }}>
              <td style={{ verticalAlign: 'top', paddingTop:'8px' }}>*</td>
              {columns.map((col, idx) => (
                <td key={idx} style={{ verticalAlign: 'top' }}>
                    {renderInputCell(col)}
                </td>
              ))}
              <td className="actions-cell" style={{ verticalAlign: 'top', paddingTop:'5px' }}>
                <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                  <Check size={18} color="green" cursor="pointer" onClick={handleSave} />
                  <X size={18} color="red" cursor="pointer" onClick={handleCancel} />
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {!isAdding && editingId === null && deletingId === null && (
        <div className="no-print" style={{ marginTop: '10px' }}>
          <button
            className='plus-btn'
            onClick={handleStartAdd}
            style={{ color: '#29abe2', fontSize: '0.9rem' }}
          >
            <Plus size={16} /> Προσθήκη Εγγραφής
          </button>
        </div>
      )}
    </div>
  );
};