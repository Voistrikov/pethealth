import React, { useState } from 'react';
import { Edit2, Save, Trash2, ArrowUpDown, PlusCircle } from 'lucide-react';
import '../styles/VetMedicalFolder.css'; // Βεβαιώσου για το path

// --- Component: Τίτλος Ενότητας (Μπεζ Κουτί) ---
export const SectionHeader = ({ icon: Icon, title }) => (
  <div className="section-header">
    <div className="section-icon-circle">
      <Icon size={24} />
    </div>
    <h2 className="section-title">{title}</h2>
  </div>
);

// --- Component: Κάρτα Πληροφοριών (Ιδιοκτήτης / Κατοικίδιο) ---
export const InfoCard = ({ imageSrc, data, onSave }) => {
  const [editField, setEditField] = useState(null);
  const [formData, setFormData] = useState(data);

  const handleEditClick = (key) => {
    setEditField(key);
  };

  const handleInputChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleSaveClick = (key) => {
    setEditField(null);
    if (onSave) onSave(formData);
  };

  return (
    <div className="info-card-layout">
      <div className="info-image-container">
        <img src={imageSrc} alt="Profile" />
      </div>
      <div className="info-fields-container">
        {Object.entries(formData).map(([key, value], index) => {
           // Mapping των κλειδιών σε Ελληνικά labels
           const labels = {
             microchip: 'Microchip', kind: 'Είδος Ζώου', name: 'Όνομα', gender: 'Φύλο', 
             breed: 'Ράτσα', color: 'Χρώμα', coat: 'Τύπος Τριχώματος', birthdate: 'Ημερομηνία Γέννησης',
             age: 'Ηλικία', size: 'Μέγεθος', afm: 'ΑΦΜ', surname: 'Επώνυμο', address: 'Διεύθυνση Κατοικίας',
             city: 'Πόλη / Περιοχή', zip: 'Τ.Κ.', phone: 'Κινητό Τηλέφωνο', email: 'email'
           };

           return (
            <div key={index} className="info-row">
              <span className="info-label">{labels[key] || key}</span>
              <div className="info-value">
                {editField === key ? (
                  <input 
                    className="info-input"
                    value={value} 
                    onChange={(e) => handleInputChange(key, e.target.value)}
                  />
                ) : (
                  <span>{value}</span>
                )}
                
                {editField === key ? (
                   <Save size={16} className="edit-icon" onClick={() => handleSaveClick(key)} color="green"/>
                ) : (
                   <Edit2 size={16} className="edit-icon" onClick={() => handleEditClick(key)} />
                )}
              </div>
            </div>
           );
        })}
      </div>
    </div>
  );
};

// --- Component: Πίνακας Ιστορικού (Generic Table) ---
export const MedicalTable = ({ columns, data, onAddRow }) => {
  const [rows, setRows] = useState(data);
  const [sortAsc, setSortAsc] = useState(true);
  
  // State για τη νέα γραμμή
  const [newRow, setNewRow] = useState(
    columns.reduce((acc, col) => ({ ...acc, [col.key]: '' }), {})
  );
  const [isAdding, setIsAdding] = useState(false);

  // Sorting Logic
  const handleSort = () => {
    const sorted = [...rows].sort((a, b) => {
        // Υποθέτουμε ότι η πρώτη στήλη είναι πάντα ημερομηνία για απλοποίηση
        const dateA = new Date(a[columns[0].key].split(' ').reverse().join('-')); // Simple parse attempt
        const dateB = new Date(b[columns[0].key].split(' ').reverse().join('-'));
        return sortAsc ? dateA - dateB : dateB - dateA;
    });
    setRows(sorted);
    setSortAsc(!sortAsc);
  };

  const handleNewRowChange = (key, value) => {
    setNewRow({ ...newRow, [key]: value });
  };

  const saveNewRow = () => {
    setRows([...rows, { ...newRow, id: rows.length + 1 }]);
    setNewRow(columns.reduce((acc, col) => ({ ...acc, [col.key]: '' }), {}));
    setIsAdding(false);
    if(onAddRow) onAddRow(newRow);
  };

  const deleteRow = (id) => {
    if(window.confirm("Διαγραφή εγγραφής;")) {
        setRows(rows.filter(r => r.id !== id));
    }
  };

  return (
    <div className="table-wrapper">
       <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '5px' }}>
          <button className="sort-btn" onClick={handleSort}>
              <ArrowUpDown size={14} /> Ημερομηνία
          </button>
       </div>

       <div className="table-container">
         <table className="medical-table">
           <thead>
             <tr>
               <th style={{width: '30px'}}>#</th>
               {columns.map((col, idx) => <th key={idx}>{col.label}</th>)}
               <th style={{width: '30px'}}></th>
             </tr>
           </thead>
           <tbody>
             {rows.map((row, idx) => (
               <tr key={row.id || idx}>
                 <td>{idx + 1}</td>
                 {columns.map((col, cIdx) => (
                   <td key={cIdx}>{row[col.key]}</td>
                 ))}
                 <td>
                    <Trash2 size={16} color="#aaa" style={{cursor: 'pointer'}} onClick={() => deleteRow(row.id)}/>
                 </td>
               </tr>
             ))}
             
             {/* Γραμμή Προσθήκης */}
             {isAdding && (
               <tr style={{ backgroundColor: '#f9f9f9' }}>
                 <td>*</td>
                 {columns.map((col, idx) => (
                   <td key={idx}>
                     <input 
                        className="table-input"
                        placeholder={col.label}
                        value={newRow[col.key]}
                        onChange={(e) => handleNewRowChange(col.key, e.target.value)}
                     />
                   </td>
                 ))}
                 <td></td>
               </tr>
             )}
           </tbody>
         </table>

         <div className="add-row-container">
            {!isAdding ? (
                <button className="btn-add-entry" onClick={() => setIsAdding(true)}>
                    <PlusCircle size={16} /> Προσθήκη {columns[0].label.split(' ')[0]} {/* Hacky label */}
                </button>
            ) : (
                <>
                    <button className="btn-save-entry" onClick={saveNewRow}>Αποθήκευση</button>
                    <button className="btn-add-entry" onClick={() => setIsAdding(false)}>Ακύρωση</button>
                </>
            )}
         </div>
       </div>
    </div>
  );
};