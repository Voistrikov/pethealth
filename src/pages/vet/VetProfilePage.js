import React, { useState, useEffect, useRef } from 'react'; // ΝΕΟ: Προσθήκη useRef
import { useNavigate } from 'react-router-dom';
import { Plus, X, SaveIcon, Edit, CameraIcon, Copy, Trash2 } from 'lucide-react'; // Πρόσθεσε το Trash2
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

import defaultUserImage from '../../assets/default_user.png';


const VetProfilePage = () => {
  const [vet, setVet] = useState(null);
  const [originalVet, setOriginalVet] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // ΝΕΟ: Ref για το κρυφό input αρχείων
  const fileInputRef = useRef(null);

  const navigate = useNavigate();
  const API_URL = "http://localhost:5000/users"; 

  const daysMap = {
    monday: "Δευτέρα", tuesday: "Τρίτη", wednesday: "Τετάρτη",
    thursday: "Πέμπτη", friday: "Παρασκευή", saturday: "Σάββατο", sunday: "Κυριακή"
  };

const [errors, setErrors] = useState({});

const isFormValid =
  vet &&
  vet.name &&
  vet.surname &&
  vet.afm &&
  vet.email &&
  !errors.name &&
  !errors.surname &&
  !errors.afm &&
  !errors.email;
  
  useEffect(() => {
    const storedUserStr = localStorage.getItem('user');
    if (!storedUserStr) { navigate('/login'); return; }

    const currentUser = JSON.parse(storedUserStr);
    // Προαιρετικά: Έλεγχος αν είναι vet
    // if (currentUser.role !== 'vet') { alert("Δεν έχετε δικαίωμα πρόσβασης."); navigate('/'); return; }

    fetch(`${API_URL}/${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        // --- DATA SANITIZATION ---
        if (!data.vet_details) data.vet_details = {};
        if (!Array.isArray(data.vet_details.phones)) data.vet_details.phones = [];
        if (!data.vet_details.education) data.vet_details.education = {};
        if (!Array.isArray(data.vet_details.education.degrees)) data.vet_details.education.degrees = [];
        if (!data.vet_details.operating_hours) data.vet_details.operating_hours = {};
        Object.keys(daysMap).forEach(day => {
            if (!Array.isArray(data.vet_details.operating_hours[day])) {
                data.vet_details.operating_hours[day] = [];
            }
        });
        // ---------------------------

        setVet(data);
        setOriginalVet(JSON.parse(JSON.stringify(data))); 
        setLoading(false);
      })
      .catch(err => {
          console.error("Error fetching vet data:", err);
          setLoading(false);
      });
  }, [navigate]);

const validateField = (field, value) => {
  let error = '';

  if (!value) {
    error = 'Υποχρεωτικό πεδίο';
  }

  if ((field === 'name' || field === 'surname') && value && !nameRegex.test(value)) {
    error = 'Μόνο ελληνικοί ή αγγλικοί χαρακτήρες';
  }

  if (field === 'afm' && value) {
    if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
    else if (value.length !== 9) error = '9 ψηφία';
  }

  if (field === 'email' && value && !emailRegex.test(value)) {
    error = 'Μη έγκυρο email';
  }

  setErrors(prev => ({ ...prev, [field]: error }));
};


  // --- Handlers ---
  const handleChange = (val, path) => {
  const field = path[path.length - 1];

  setVet(prev => {
    const newVet = { ...prev };
    let current = newVet;
    for (let i = 0; i < path.length - 1; i++) current = current[path[i]];
    current[field] = val;
    return newVet;
  });

  validateField(field, val);
};

const renderError = field =>
  isEditing && errors[field] && (
    <div style={{ color: 'red', fontSize: '0.75rem', marginTop: '4px' }}>
      {errors[field]}
    </div>
  );


  // --- ΝΕΟ: Handler για την επιλογή φωτογραφίας ---
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Προαιρετικός έλεγχος μεγέθους (π.χ. όριο 2MB επειδή το base64 βαραίνει το json)
    if (file.size > 2 * 1024 * 1024) {
        alert("Το αρχείο είναι πολύ μεγάλο. Παρακαλώ επιλέξτε εικόνα μικρότερη από 2MB.");
        return;
    }

    // Χρήση FileReader για μετατροπή της εικόνας σε Base64 string
    const reader = new FileReader();
    reader.onloadend = () => {
        // Το result είναι ένα μακρύ string τύπου "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
        const base64String = reader.result;
        // Ενημερώνουμε το state όπως κάνουμε και με τα άλλα πεδία
        handleChange(base64String, ['avatar']);
    };
    // Διαβάζουμε το αρχείο ως Data URL
    reader.readAsDataURL(file);
  };

  // --- ΝΕΟ: Handler για διαγραφή φωτογραφίας ---
  const handleRemoveAvatar = () => {
    if (window.confirm("Είστε σίγουροι ότι θέλετε να αφαιρέσετε τη φωτογραφία;")) {
        // Ορίζουμε το avatar ως κενό string. 
        // Ο κώδικας στο render θα δείξει αυτόματα το default.png
        handleChange("", ['avatar']); 
    }
  };

  const handleArrayChange = (val, index, arrayPath) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      const arr = arrayPath.reduce((obj, key) => obj[key], newVet);
      arr[index] = val;
      return newVet;
    });
  };

  const addItem = (item, arrayPath) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      const arr = arrayPath.reduce((obj, key) => obj[key], newVet);
      arr.push(item);
      return newVet;
    });
  };

  const removeItem = (index, arrayPath) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      const arr = arrayPath.reduce((obj, key) => obj[key], newVet);
      arr.splice(index, 1);
      return newVet;
    });
  };

  // Phone Handlers
  const handlePhoneChange = (index, field, val) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.phones[index][field] = val;
      return newVet;
    });
  };

  const addPhone = () => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.phones.push({ type: "Κινητό", number: "" });
      return newVet;
    });
  };

  const removePhone = (index) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.phones.splice(index, 1);
      return newVet;
    });
  };

  // Schedule Handlers
  const handleTimeChange = (day, index, field, val) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.operating_hours[day][index][field] = val;
      return newVet;
    });
  };

  const addTimeSlot = (day) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.operating_hours[day].push({ start: "17:00", end: "21:00" });
      return newVet;
    });
  };

  const removeTimeSlot = (day, index) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      newVet.vet_details.operating_hours[day].splice(index, 1);
      return newVet;
    });
  };

  const toggleDayStatus = (day) => {
    setVet(prev => {
      const newVet = JSON.parse(JSON.stringify(prev));
      const currentHours = newVet.vet_details.operating_hours[day];
      if (currentHours && currentHours.length > 0) {
        newVet.vet_details.operating_hours[day] = [];
      } else {
        newVet.vet_details.operating_hours[day] = [{ start: "09:00", end: "17:00" }];
      }
      return newVet;
    });
  };

  const copyDaySchedule = (currentDayKey) => {
    const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const currentIndex = daysOrder.indexOf(currentDayKey);
    if (currentIndex > 0) {
      const prevDayKey = daysOrder[currentIndex - 1];
      const prevDaySchedule = vet.vet_details.operating_hours[prevDayKey];
      setVet(prev => {
        const newVet = JSON.parse(JSON.stringify(prev));
        newVet.vet_details.operating_hours[currentDayKey] = JSON.parse(JSON.stringify(prevDaySchedule));
        return newVet;
      });
    }
  };

  const handleSave = () => {
    fetch(`${API_URL}/${vet.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vet)
    })
      .then(() => {
        setOriginalVet(JSON.parse(JSON.stringify(vet)));
        setIsEditing(false);
        const currentUser = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...currentUser, ...vet }));
      })
      .catch(err => alert("Error saving data"));
  };

  

  


  const nameRegex = /^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώ\s]+$/;
  const numberRegex = /^[0-9]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handleCancel = () => {
  setVet(JSON.parse(JSON.stringify(originalVet)));
  setErrors({});
  setIsEditing(false);
};



  if (loading) return <div className="page-container" style={{marginLeft:'250px'}}>Φόρτωση προφίλ...</div>;
  if (!vet) return <div className="page-container" style={{marginLeft:'250px'}}>Ο χρήστης δεν βρέθηκε.</div>;

  const details = vet.vet_details;

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "το Προφίλ μου", url: null }]} />

      <div className="page-container" style={{backgroundColor: '#f8f9fa'}}>
        <VetNavbar />

        <div className="main-area">
          <div style={{marginBottom:'20px'}}>
            <h1 className="page-title">το Προφίλ μου</h1>
            <div className="actions">
              {isEditing ? (
                <>
                  <button
  className="edit-btn save-btn"
  onClick={handleSave}
  disabled={!isFormValid}
  style={!isFormValid ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
>
  <SaveIcon size={18}/> Αποθήκευση
</button>

                  <button className="edit-btn cancel-btn" onClick={handleCancel}><X size={18}/> Ακύρωση</button>
                </>
              ) : (
                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                  <Edit size={18}/> Επεξεργασία
                </button>
              )}
            </div>
          </div>

          <div className="profile-content">
            <div className="profile-left">
              <div className="section-title">Φωτογραφία</div>
              <div className="profile-img-box">
                {/* Αν το vet.avatar είναι κενό, δείχνει το default.png */}
                <img src={vet.avatar || defaultUserImage} alt="Vet Profile" />
                
                {isEditing && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', alignItems: 'center' }}>
                    
                    {/* Κουμπί Αλλαγής */}
                    <button 
                        className="avatar-edit-overlay" 
                        style={{ margin: 0, width: '100%', justifyContent: 'center' }} 
                        onClick={() => fileInputRef.current.click()}
                    >
                        <CameraIcon size={16}/> Αλλαγή
                    </button>

                    {/* ΝΕΟ: Κουμπί Αφαίρεσης */}
                    <button 
                        className="avatar-edit-overlay" 
                        style={{ margin: 0, width: '100%', justifyContent: 'center', color: '#e74c3c', borderColor: '#e74c3c' }} 
                        onClick={handleRemoveAvatar}
                    >
                        <Trash2 size={16}/> Αφαίρεση
                    </button>

                    {/* Κρυφό Input */}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        style={{display: 'none'}} 
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="profile-right">
              {/* --- 1. Προσωπικά Στοιχεία --- */}
              <div>
                <div className="section-title">Προσωπικά Στοιχεία</div>
                <div className="info-panel">
                  <div className="info-row">
                    <div className="info-label">Όνομα</div>
                    <div className="info-value">
                      {isEditing
                                                ? <>
                                                    <input className="edit-input" value={vet.name} onChange={e => handleChange(e.target.value, ['name'])} />
                                                    {renderError('name')}
                                                </>
                                                : vet.name}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">Επώνυμο</div>
                    <div className="info-value">
                        {isEditing
                                                ? <>
                                                    <input className="edit-input" value={vet.surname} onChange={e => handleChange(e.target.value, ['surname'])} />
                                                    {renderError('surname')}
                                                </>
                                                : vet.surname}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">ΑΦΜ</div>
                    <div className="info-value">
                      {isEditing ?
                      <> <input className="edit-input" value={vet.afm || ""} onChange={(e) => handleChange(e.target.value, ['afm'])} />
                         {renderError('afm')}
                      </>
                       : vet.afm}
                    </div>
                  </div>
                </div>
              </div>

              {/* --- 2. Σπουδές --- */}
              <div>
                <div className="section-title">Σπουδές και Εμπειρία</div>
                <div className="info-panel">
                  <div className="info-row">
                    <div className="info-label">Επαγγελματικός Τίτλος</div>
                    <div className="info-value">
                      {isEditing ? <input className="edit-input" value={details.education.title || ""} onChange={(e) => handleChange(e.target.value, ['vet_details', 'education', 'title'])} /> : details.education.title}
                    </div>
                  </div>
                  
                  {details.education.degrees.map((degree, idx) => (
                    <div className="info-row" key={idx}>
                      <div className="info-label">Πτυχίο {idx + 1}</div>
                      <div className="info-value" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {isEditing ? (
                          <>
                            <input className="edit-input" value={degree} onChange={(e) => handleArrayChange(e.target.value, idx, ['vet_details', 'education', 'degrees'])} />
                            <span className="remove-icon" onClick={() => removeItem(idx, ['vet_details', 'education', 'degrees'])}><X size={18}/></span>
                          </>
                        ) : (
                          <span>{degree}</span>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {isEditing && (
                    <div className="info-row add-action-row">
                      <div className="info-label"></div>
                      <button className="plus-btn" onClick={() => addItem("", ['vet_details', 'education', 'degrees'])}>
                        <Plus size={16} /> Προσθήκη Πτυχίου
                      </button>
                    </div>
                  )}

                  <div className="info-row">
                    <div className="info-label">Έτος έναρξης επαγγ.</div>
                    <div className="info-value">
                      {isEditing ? (
                          <input type="number" className="edit-input" value={details.education.start_year || ""} onChange={(e) => handleChange(e.target.value, ['vet_details', 'education', 'start_year'])} />
                      ) : (
                          <span>{details.education.start_year || "-"}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* --- 3. Στοιχεία Ιατρείου --- */}
              <div>
                <div className="section-title">Στοιχεία Ιατρείου</div>
                <div className="info-panel">
                  <div className="info-row">
                    <div className="info-label">Όνομα Κτηνιατρείου</div>
                    <div className="info-value">
                      {isEditing ? <input className="edit-input" value={details.clinic_name || ""} onChange={(e) => handleChange(e.target.value, ['vet_details', 'clinic_name'])} /> : details.clinic_name}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">Διεύθυνση</div>
                    <div className="info-value">
                      {isEditing ? <input className="edit-input" value={details.address_info?.street || ""} onChange={(e) => handleChange(e.target.value, ['vet_details', 'address_info', 'street'])} /> : details.address_info?.street}
                    </div>
                  </div>

                   <div className='info-label' style={{marginTop: '20px', marginBottom: '10px'}}>Ωράριο Λειτουργίας</div>
                   <div className="schedule-container">
                    {Object.entries(daysMap).map(([key, label], index) => {
                      const isOpen = details.operating_hours[key] && details.operating_hours[key].length > 0;
                      
                      return (
                        <div key={key} className={`schedule-row ${isEditing ? 'editing' : ''} ${!isOpen ? 'closed' : ''}`}>
                          <div className="day-label">
                            {isEditing && (
                                <label className="switch-container" style={{marginRight:'10px'}}>
                                    <input type="checkbox" className="switch-input" checked={isOpen} onChange={() => toggleDayStatus(key)} />
                                    <span className="switch-slider"></span>
                                </label>
                            )}
                            {label}
                          </div>
                          <div className="day-content">
                            {isOpen ? (
                              <>
                                {details.operating_hours[key].map((slot, idx) => (
                                  <div key={idx} className={`time-chip-styled ${!isEditing ? 'view-mode' : ''}`}>
                                    {isEditing ? (
                                      <>
                                        <input type="time" className="time-input-styled" value={slot.start} onChange={(e) => handleTimeChange(key, idx, 'start', e.target.value)} />
                                        <span>-</span>
                                        <input type="time" className="time-input-styled" value={slot.end} onChange={(e) => handleTimeChange(key, idx, 'end', e.target.value)} />
                                        <span className="remove-icon" onClick={() => removeTimeSlot(key, idx)} style={{marginLeft:'5px'}}><X size={14} /></span>
                                      </>
                                    ) : (
                                      <span>{slot.start} - {slot.end}</span>
                                    )}
                                  </div>
                                ))}
                                {isEditing && (
                                  <button className="plus-icon-btn" onClick={() => addTimeSlot(key)}><Plus size={14} /></button>
                                )}
                              </>
                            ) : (
                              <span style={{fontStyle:'italic', color:'#999', fontSize:'0.9rem'}}>Κλειστά</span>
                            )}
                            {isEditing && !isOpen && index > 0 && (
                                <button className="copy-btn" onClick={() => copyDaySchedule(key)}><Copy size={12}/> Αντιγραφή {Object.values(daysMap)[index-1]}ς</button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* --- 4. Στοιχεία Επικοινωνίας --- */}
              <div>
                <div className="section-title">Στοιχεία Επικοινωνίας</div>
                <div className="info-panel">
                  {details.phones.map((phone, idx) => (
                    <div className="info-row" key={idx}>
                      <div className="info-label">
                          {isEditing ? `Τηλέφωνο ${idx + 1}` : phone.type}
                      </div>
                      
                      <div className="info-value" style={{ display: 'flex', alignItems: 'center' }}>
                        {isEditing ? (
                          <>
                            <select 
                              className="phone-select"
                              value={phone.type}
                              onChange={(e) => handlePhoneChange(idx, 'type', e.target.value)}
                            >
                              <option value="Σταθερό">Σταθερό</option>
                              <option value="Κινητό">Κινητό</option>
                              <option value="Ιατρείο">Ιατρείο</option>
                              <option value="Έκτακτης Ανάγκης">Έκτακτης Ανάγκης</option>
                            </select>
                            <input 
                              className="phone-input"
                              type="tel"
                              value={phone.number} 
                              onChange={(e) => handlePhoneChange(idx, 'number', e.target.value)} 
                              placeholder="Αριθμός"
                            />
                            <span className="remove-icon" onClick={() => removePhone(idx)} style={{marginLeft:'8px'}}><X size={18}/></span>
                          </>
                        ) : (
                          <span>{phone.number}</span>
                        )}
                      </div>
                    </div>
                  ))}

                  {isEditing && (
                    <div className="info-row add-action-row">
                      <div className="info-label"></div>
                      <button className="plus-btn" onClick={addPhone}>
                        <Plus size={16} /> Προσθήκη Τηλεφώνου
                      </button>
                    </div>
                  )}

                  <div className="info-row">
                    <div className="info-label">Email</div>
                    <div className="info-value">
                      {isEditing ? <input className="edit-input" value={vet.email} onChange={(e) => handleChange(e.target.value, ['email'])} /> : vet.email}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* --- Περιγραφή --- */}
              <div>
                <div className="section-title">Περιγραφή</div>
                <div className="info-panel">
                   {isEditing ? (
                       <div className="desc-container">
                           <textarea 
                              className="desc-textarea" 
                              value={details.description || ""} 
                              maxLength={300}
                              onChange={(e) => handleChange(e.target.value, ['vet_details', 'description'])} 
                              style={{
                                width: '98%', 
                                padding: '10px', 
                                minHeight: '100px',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                                fontFamily: 'inherit'
                              }} 
                           />
                           <div style={{textAlign: 'right', fontSize: '0.8rem', color: '#888', marginTop: '5px'}}>
                              {details.description ? details.description.length : 0}/300 χαρακτήρες
                           </div>
                       </div>
                   ) : (
                       <p>{details.description || "Δεν έχει προστεθεί περιγραφή."}</p>
                   )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetProfilePage;