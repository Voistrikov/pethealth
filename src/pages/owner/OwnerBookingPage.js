import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { User, Calendar, Clock, CheckCircle, ChevronLeft, ChevronRight, MapPin, Search, PawPrint } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css'; 

const OwnerBookingPage = () => {
  const { microchip } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // --- State Steps ---
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true); // 1. Νέο Loading State
  
  // --- Data States ---
  const [vets, setVets] = useState([]);           
  const [recentVets, setRecentVets] = useState([]); 
  const [showAllVets, setShowAllVets] = useState(false); 

  const [selectedVet, setSelectedVet] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [comments, setComments] = useState('');

  // 1. Φόρτωση Δεδομένων & Διαχείριση Προεπιλογών
  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true); // Ξεκινάει η φόρτωση
        try {
            // A. Φόρτωση Κτηνιάτρων (Βελτιωμένο fetch με ?role=vet)
            const usersRes = await fetch('http://localhost:5000/users?role=vet');
            if (!usersRes.ok) throw new Error("Failed to fetch vets");

            const data = await usersRes.json();
            
            // Έλεγχος δομής JSON (Array ή Object)
            let doctors = [];
            if (Array.isArray(data)) {
                doctors = data;
            } else if (data.users) {
                 doctors = data.users.filter(u => u.role === 'vet');
            }
            
            console.log("✅ Booking Page: Vets Loaded:", doctors.length);
            setVets(doctors);

            // --- B. Προεπιλογή Γιατρού από Navigation State ---
            if (location.state && location.state.vetId) {
                const targetId = String(location.state.vetId);
                const preSelectedVet = doctors.find(d => String(d.id) === targetId);
                
                if (preSelectedVet) {
                    console.log("🎯 Pre-selecting vet:", preSelectedVet.surname);
                    setSelectedVet(preSelectedVet);
                    setStep(2); // Πήγαινε απευθείας στο Βήμα 2
                }
            }

            // --- C. Εύρεση Γιατρών από το Ιστορικό (Recent Vets) ---
            if (user && user.owner_details && user.owner_details.pets) {
                const historyVetNames = new Set();

                user.owner_details.pets.forEach(pet => {
                    const h = pet.medical_history || {};
                    if (h.vaccines) h.vaccines.forEach(v => { if (v.vet) historyVetNames.add(v.vet); });
                    if (h.exams) h.exams.forEach(e => { if (e.vet) historyVetNames.add(e.vet); });
                    if (h.surgeries) h.surgeries.forEach(s => { if (s.vet) historyVetNames.add(s.vet); });
                });

                // Ταίριασμα ονόματος από ιστορικό με τη λίστα doctors
                const foundVets = doctors.filter(doc => {
                    const docName = doc.name ? doc.name.toLowerCase().trim() : "";
                    const docSurname = doc.surname ? doc.surname.toLowerCase().trim() : "";

                    return Array.from(historyVetNames).some(historyName => {
                        const hNameLower = historyName.toLowerCase();
                        return hNameLower.includes(docName) && hNameLower.includes(docSurname);
                    });
                });
                setRecentVets(foundVets);
            }

        } catch (err) {
            console.error("Error loading data:", err);
        } finally {
            setIsLoading(false); // Τελειώνει η φόρτωση
        }
    };

    if (user) fetchData();

    // Προεπιλογή κατοικιδίου (αν υπάρχει microchip στο URL)
    if (user && user.owner_details && microchip) {
      const pet = user.owner_details.pets.find(p => p.microchip === microchip);
      if (pet) setSelectedPet(pet);
    } else if (user && user.owner_details && user.owner_details.pets.length > 0) {
      setSelectedPet(user.owner_details.pets[0]);
    }
  }, [user, microchip, location.state]); 

  // --- Handlers ---
  const handleNext = () => {
    if (step === 1 && !selectedVet) return alert("Παρακαλώ επιλέξτε Κτηνίατρο.");
    if (step === 2 && !selectedPet) return alert("Παρακαλώ επιλέξτε Κατοικίδιο.");
    if (step === 3 && (!selectedDate || !selectedTime)) return alert("Παρακαλώ επιλέξτε Ημερομηνία και Ώρα.");
    
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate('/owner/my-appointments');
  };

  const handleBooking = async () => {
    const newAppointment = {
      vetId: selectedVet.id,
      ownerId: user.id,
      petName: selectedPet.name,
      title: `(Επίσκεψη) ${user.surname}`,
      start: new Date(`${selectedDate}T${selectedTime}`).toISOString(),
      end: new Date(new Date(`${selectedDate}T${selectedTime}`).getTime() + 30*60000).toISOString(),
      type: 'exam',
      status: 'confirmed',
      details: {
        ownerName: user.name,
        ownerSurname: user.surname,
        petType: selectedPet.species,
        petMicrochip: selectedPet.microchip,
        visitType: 'exam',
        comments: comments
      }
    };

    try {
      const res = await fetch('http://localhost:5000/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAppointment)
      });

      if (res.ok) {
        alert("Το ραντεβού κλείστηκε επιτυχώς!");
        navigate('/owner/my-appointments');
      } else {
        alert("Σφάλμα κατά την αποθήκευση.");
      }
    } catch (err) {
      console.error(err);
      alert("Αποτυχία σύνδεσης.");
    }
  };

  // --- Render Steps ---
  
  // Βήμα 1: Επιλογή Κτηνιάτρου
  const renderStep1 = () => {
      const displayVets = showAllVets ? vets : recentVets;
      const title = showAllVets ? "Επιλογή Κτηνιάτρου" : "Οι Κτηνίατροί μου (από το Ιστορικό)";

      return (
        <div style={styles.stepContainer}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
              <h3 style={{...styles.stepTitle, marginBottom:0}}>{title}</h3>
              {!showAllVets && (
                  <button onClick={() => navigate('/owner/my-appointments/find-vet')} style={styles.toggleBtn}>
                      <Search size={16}/> Αναζήτηση Νέου Κτηνιάτρου
                  </button>
              )}
          </div>

          <div style={styles.grid}>
            {displayVets.length > 0 ? (
                displayVets.map(vet => (
                <div 
                    key={vet.id} 
                    style={{
                    ...styles.card, 
                    border: selectedVet?.id === vet.id ? '2px solid #27AE60' : '1px solid #eee',
                    backgroundColor: selectedVet?.id === vet.id ? '#f0fdf4' : 'white'
                    }}
                    onClick={() => setSelectedVet(vet)}
                >
                    <div style={styles.vetAvatar}>
                        <img 
                            src={vet.avatar || "/assets/default-user.png"} 
                            alt="vet" 
                            style={{width:'100%', height:'100%', objectFit:'cover'}}
                            onError={(e)=>{e.target.onerror=null; e.target.src="/assets/default-user.png"}}
                        />
                    </div>
                    <div style={{flex: 1}}>
                        <div style={{fontWeight:'bold', color:'#333'}}>Δρ. {vet.name} {vet.surname}</div>
                        <div style={{fontSize:'0.9rem', color:'#666'}}>{vet.vet_details?.clinic_name}</div>
                        <div style={{fontSize:'0.8rem', color:'#888'}}><MapPin size={14} style={{verticalAlign:'middle'}}/> {vet.vet_details?.address_info?.city}</div>
                    </div>
                    {selectedVet?.id === vet.id && <CheckCircle size={24} color="#27AE60" />}
                </div>
                ))
            ) : (
                <div style={{gridColumn: '1/-1', textAlign:'center', padding:'40px', color:'#666', backgroundColor:'#f9fafb', borderRadius:'8px', border:'1px dashed #ccc'}}>
                    <p style={{marginBottom:'15px', fontSize:'1.1rem'}}>Δεν βρέθηκαν κτηνίατροι στο ιστορικό.</p>
                    <button onClick={() => navigate('/owner/my-appointments/find-vet')} style={styles.nextBtn}>
                        Αναζήτηση Κτηνιάτρου
                    </button>
                    {/* Fallback για εμφάνιση όλων αν το ιστορικό είναι άδειο */}
                    <button onClick={() => setShowAllVets(true)} style={{...styles.nextBtn, backgroundColor:'#888', marginLeft:'10px'}}>
                        Προβολή Όλων
                    </button>
                </div>
            )}
          </div>
        </div>
      );
  };

  // Βήμα 2: Επιλογή Κατοικιδίου
  const renderStep2 = () => (
    <div style={styles.stepContainer}>
      <h3 style={styles.stepTitle}>Επιλογή Κατοικιδίου</h3>
      
      {selectedVet && (
          <div style={{marginBottom:'20px', padding:'10px', backgroundColor:'#e0f2fe', borderRadius:'8px', color:'#0369a1', display:'flex', alignItems:'center', gap:'10px'}}>
              <CheckCircle size={18} />
              <span>Επιλεγμένος Κτηνίατρος: <strong>Δρ. {selectedVet.name} {selectedVet.surname}</strong></span>
              <button onClick={() => setStep(1)} style={{marginLeft:'auto', background:'none', border:'none', color:'#0284c7', cursor:'pointer', textDecoration:'underline'}}>Αλλαγή</button>
          </div>
      )}

      <div style={{marginBottom: '20px'}}>
          <select 
            style={styles.select}
            value={selectedPet?.microchip || ''}
            onChange={(e) => {
                const p = user.owner_details.pets.find(pet => pet.microchip === e.target.value);
                setSelectedPet(p);
            }}
          >
              {user.owner_details.pets.map(p => (
                  <option key={p.microchip} value={p.microchip}>{p.name} ({p.microchip})</option>
              ))}
          </select>
      </div>

      {selectedPet && (
          <div style={styles.petCardDisplay}>
              <div style={styles.petImageContainer}>
                  <img src={selectedPet.image} alt={selectedPet.name} style={styles.petImage} onError={(e) => e.target.src='/assets/pets/default.png'}/>
              </div>
              <div style={styles.petInfoTable}>
                  <div style={styles.infoRow}><span style={styles.infoLabel}>Όνομα:</span> <span>{selectedPet.name}</span></div>
                  <div style={styles.infoRow}><span style={styles.infoLabel}>Microchip:</span> <span>{selectedPet.microchip}</span></div>
                  <div style={styles.infoRow}><span style={styles.infoLabel}>Είδος:</span> <span>{selectedPet.species}</span></div>
                  <div style={styles.infoRow}><span style={styles.infoLabel}>Φύλο:</span> <span>{selectedPet.gender}</span></div>
              </div>
          </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div style={styles.stepContainer}>
      <h3 style={styles.stepTitle}>Στοιχεία Ραντεβού</h3>
      <div style={{display:'flex', gap:'20px', flexWrap:'wrap'}}>
          <div style={{flex:1}}>
              <label style={styles.label}>Ημερομηνία</label>
              <input type="date" style={styles.input} value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div style={{flex:1}}>
              <label style={styles.label}>Ώρα</label>
              <select style={styles.input} value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)}>
                  <option value="">Επιλέξτε Ώρα</option>
                  <option value="09:00">09:00 - 09:30</option>
                  <option value="09:30">09:30 - 10:00</option>
                  <option value="10:00">10:00 - 10:30</option>
                  <option value="10:30">10:30 - 11:00</option>
                  <option value="11:00">11:00 - 11:30</option>
                  <option value="17:00">17:00 - 17:30</option>
                  <option value="17:30">17:30 - 18:00</option>
                  <option value="18:00">18:00 - 18:30</option>
              </select>
          </div>
      </div>
      <div style={{marginTop: '20px'}}>
          <label style={styles.label}>Σχόλια / Λόγος Επίσκεψης</label>
          <textarea style={styles.textarea} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Π.χ. Ετήσιος εμβολιασμός" />
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div style={styles.stepContainer}>
      <h3 style={styles.stepTitle}>Επιβεβαίωση Στοιχείων</h3>
      <div style={styles.summaryCard}>
          <h4 style={{color:'#27AE60', borderBottom:'1px solid #eee', paddingBottom:'10px'}}>Σύνοψη Ραντεβού</h4>
          <div style={styles.summaryRow}><strong>Κτηνίατρος:</strong><span>{selectedVet?.name} {selectedVet?.surname} ({selectedVet?.vet_details?.clinic_name})</span></div>
          <div style={styles.summaryRow}><strong>Κατοικίδιο:</strong><span>{selectedPet?.name} ({selectedPet?.species})</span></div>
          <div style={styles.summaryRow}><strong>Ημερομηνία:</strong><span>{selectedDate}</span></div>
          <div style={styles.summaryRow}><strong>Ώρα:</strong><span>{selectedTime}</span></div>
          <div style={styles.summaryRow}><strong>Σχόλια:</strong><span>{comments || "-"}</span></div>
      </div>
    </div>
  );

  const steps = [
      { num: 1, label: 'Κτηνίατρος' },
      { num: 2, label: 'Κατοικίδιο' },
      { num: 3, label: 'Ραντεβού' },
      { num: 4, label: 'Κλείσιμο' }
  ];

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: 'calc(100% - 250px)' }}>
            
            <h1 style={styles.pageTitle}>Προγραμματισμός Ραντεβού</h1>

            <div style={styles.stepperContainer}>
                <div style={styles.stepperLine}></div>
                {steps.map((s) => (
                    <div key={s.num} style={styles.stepItem}>
                        <div style={{
                            ...styles.stepCircle,
                            backgroundColor: step >= s.num ? '#ff9f43' : '#eee', 
                            color: step >= s.num ? 'white' : '#999'
                        }}>
                            {s.num === 1 && <User size={20}/>}
                            {s.num === 2 && <PawPrint size={20}/>}
                            {s.num === 3 && <Calendar size={20}/>}
                            {s.num === 4 && <CheckCircle size={20}/>}
                        </div>
                        <span style={{
                            ...styles.stepLabel,
                            color: step >= s.num ? '#333' : '#999',
                            fontWeight: step === s.num ? 'bold' : 'normal'
                        }}>{s.label}</span>
                    </div>
                ))}
            </div>

            <div style={styles.contentArea}>
                {/* 2. Εμφάνιση Loading ή Περιεχομένου */}
                {isLoading ? (
                    <div style={{textAlign:'center', padding:'50px', color:'#666', fontSize:'1.2rem'}}>
                        Φόρτωση δεδομένων...
                    </div>
                ) : (
                    <>
                        {step === 1 && renderStep1()}
                        {step === 2 && renderStep2()}
                        {step === 3 && renderStep3()}
                        {step === 4 && renderStep4()}
                    </>
                )}
            </div>

            <div style={styles.footerButtons}>
                <button onClick={handleBack} style={styles.backBtn}>
                    <ChevronLeft size={18}/> {step === 1 ? 'Επιστροφή' : 'Προηγούμενο'}
                </button>
                {step < 4 ? (
                    <button onClick={handleNext} style={styles.nextBtn}>Επόμενο <ChevronRight size={18}/></button>
                ) : (
                    <button onClick={handleBooking} style={styles.confirmBtn}>Ολοκλήρωση Κράτησης</button>
                )}
            </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    pageTitle: { fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', marginBottom: '40px', fontFamily: 'Segoe UI', textAlign:'center' },
    stepperContainer: { display: 'flex', justifyContent: 'space-between', position: 'relative', maxWidth: '800px', margin: '0 auto 40px auto' },
    stepperLine: { position: 'absolute', top: '25px', left: '0', right: '0', height: '4px', backgroundColor: '#eee', zIndex: 0 },
    stepItem: { zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: 'transparent' },
    stepCircle: { width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', transition: 'all 0.3s' },
    stepLabel: { fontSize: '0.9rem' },
    
    contentArea: { maxWidth: '800px', margin: '0 auto', minHeight: '300px' },
    stepContainer: { animation: 'fadeIn 0.3s ease-in' },
    stepTitle: { fontSize: '1.5rem', color: '#333', marginBottom: '20px', borderLeft: '5px solid #ff9f43', paddingLeft: '15px' },
    
    toggleBtn: { backgroundColor: '#2D9CDB', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: '600' },
    
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' },
    card: { display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' },
    vetAvatar: { width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#ddd' },
    
    petCardDisplay: { backgroundColor: '#FFF5E6', padding: '20px', borderRadius: '10px', display: 'flex', gap: '20px', alignItems: 'center', border: '1px solid #FFE0B2' },
    petImageContainer: { width: '150px', height: '150px', borderRadius: '10px', overflow: 'hidden', border: '3px solid white', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' },
    petImage: { width: '100%', height: '100%', objectFit: 'cover' },
    petInfoTable: { flex: 1 },
    infoRow: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E6CDA5', padding: '8px 0', color: '#555' },
    infoLabel: { fontWeight: 'bold', color: '#888' },
    
    select: { width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '1rem', backgroundColor: 'white' },
    label: { display: 'block', marginBottom: '8px', fontWeight: '600', color: '#555' },
    input: { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '1rem' },
    textarea: { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '1rem', minHeight: '100px' },
    
    summaryCard: { backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #eee' },
    summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f9f9f9', fontSize: '1.1rem' },

    footerButtons: { maxWidth: '800px', margin: '40px auto 0', display: 'flex', justifyContent: 'space-between' },
    backBtn: { display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 20px', border: '1px solid #2D9CDB', color: '#2D9CDB', backgroundColor: 'white', borderRadius: '5px', cursor: 'pointer', fontSize: '1rem' },
    nextBtn: { display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 25px', border: 'none', color: 'white', backgroundColor: '#2D9CDB', borderRadius: '5px', cursor: 'pointer', fontSize: '1rem' },
    confirmBtn: { padding: '12px 30px', border: 'none', color: 'white', backgroundColor: '#27AE60', borderRadius: '5px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(39, 174, 96, 0.3)' }
};

export default OwnerBookingPage;