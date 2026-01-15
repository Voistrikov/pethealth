import React, { useState } from 'react';
import { Plus, Check, X, Edit2, Trash2 } from 'lucide-react';

// --- Helper: Μετατροπή σε ISO (YYYY-MM-DD) για το input[type="date"] ---
const toISODate = (dateStr) => {
  if (!dateStr) return "";

  // 1. Αν είναι ήδη ISO (π.χ. 2026-01-15), το επιστρέφουμε ως έχει
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;

  // 2. Αν είναι μορφή DD/MM/YYYY (π.χ. 13/11/2025)
  if (dateStr.includes('/')) {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const [d, m, y] = parts;
      // Προσοχή: Βεβαιωνόμαστε ότι είναι έτος-μήνας-μέρα
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }

  // 3. Αν είναι Ελληνική μορφή (π.χ. 15 Ιανουαρίου 2026)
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

  return ""; // Αν αποτύχουν όλα, επιστρέφει κενό
};

// --- Helper: Εμφάνιση ημερομηνίας (για View Mode) ---
const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "-";
  if (dateStr.includes('Ιαν') || dateStr.includes('/')) return dateStr;

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('el-GR');
};

export const MedicalTable = ({ columns, data, onUpdateList, defaultValues = {} }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [rowState, setRowState] = useState({});

  const handleStartAdd = () => {
    setRowState(defaultValues);
    setIsAdding(true);
    setEditingId(null);
  };

  const handleStartEdit = (row, index) => {
    setRowState(row);
    setEditingId(index);
    setIsAdding(false);
  };

  const handleInputChange = (key, value) => {
    setRowState(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    let newData = [...data];
    if (isAdding) {
      newData.push(rowState);
    } else {
      newData[editingId] = rowState;
    }
    onUpdateList(newData);
    setRowState({});
    setIsAdding(false);
    setEditingId(null);
  };

  const handleDelete = () => {
    if (window.confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτή την εγγραφή;")) {
      const newData = data.filter((_, i) => i !== editingId);
      onUpdateList(newData);
      setEditingId(null);
      setRowState({});
    }
  };

  const isDateColumn = (key) => ['date', 'next', 'birth_date'].includes(key);

  return (
    <div className="table-wrapper">
      <table className="medical-table">
        <thead>
          <tr>
            <th style={{ width: '30px' }}>#</th>
            {columns.map((col, idx) => <th key={idx}>{col.label}</th>)}
            <th className="actions-cell" style={{ width: '100px' }}>Ενέργειες</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, rIdx) => {
            const isEditingThisRow = (editingId === rIdx);

            return (
              <tr key={rIdx} style={isEditingThisRow ? { background: '#fff7ed' } : {}}>
                <td>{rIdx + 1}</td>

                {columns.map((col, cIdx) => (
                  <td key={cIdx}>
                    {isEditingThisRow ? (
                      <input
                        type={isDateColumn(col.key) ? "date" : "text"}
                        // ΕΔΩ ΕΙΝΑΙ Η ΔΙΟΡΘΩΣΗ: Μετατροπή σε ISO πριν μπει στο input
                        value={isDateColumn(col.key) ? toISODate(rowState[col.key]) : (rowState[col.key] || '')}
                        onChange={(e) => handleInputChange(col.key, e.target.value)}
                        style={{ width: '100%', padding: '4px' }}
                      />
                    ) : (
                      isDateColumn(col.key) ? formatDateDisplay(row[col.key]) : (row[col.key] || '-')
                    )}
                  </td>
                ))}

                <td className="actions-cell">
                  {isEditingThisRow ? (
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <Check size={18} color="green" cursor="pointer" onClick={handleSave} title="Αποθήκευση" />
                      <X size={18} color="#999" cursor="pointer" onClick={() => setEditingId(null)} title="Ακύρωση" />
                      <Trash2 size={18} color="red" cursor="pointer" onClick={handleDelete} title="Διαγραφή" />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                      <Edit2 size={16} color="#555" cursor="pointer" onClick={() => handleStartEdit(row, rIdx)} title="Επεξεργασία" />
                    </div>
                  )}
                </td>
              </tr>
            );
          })}

          {isAdding && (
            <tr style={{ backgroundColor: '#f0fdf4' }}>
              <td>*</td>
              {columns.map((col, idx) => (
                <td key={idx}>
                  <input
                    type={isDateColumn(col.key) ? "date" : "text"}
                    placeholder={col.label}
                    // Επίσης χρήση του toISODate και εδώ για σιγουριά, αν και στο Add συνήθως ξεκινάει με ISO
                    value={isDateColumn(col.key) ? toISODate(rowState[col.key]) : (rowState[col.key] || '')}
                    onChange={(e) => handleInputChange(col.key, e.target.value)}
                    style={{ width: '100%', padding: '5px' }}
                  />
                </td>
              ))}
              <td className="actions-cell">
                <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                  <Check size={18} color="green" cursor="pointer" onClick={handleSave} />
                  <X size={18} color="red" cursor="pointer" onClick={() => setIsAdding(false)} />
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {!isAdding && editingId === null && (
        <div className="no-print" style={{ marginTop: '10px' }}>
          <button
            className='plus-btn'
            onClick={handleStartAdd}
            style={{
              color: '#29abe2', fontSize: '0.9rem'
            }}
          >
            <Plus size={16} /> Προσθήκη Εγγραφής
          </button>
        </div>
      )}
    </div>
  );
};