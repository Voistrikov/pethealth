import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Προσθήκη useNavigate
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/OwnerNavbar'; 
import Breadcrumb from '../../components/Breadcrumb';
import { Activity, Calendar, FileText, Syringe, Stethoscope, AlertTriangle } from 'lucide-react';
import '../../styles/SubPages.css'; 

const OwnerPetsPage = () => {
  const navigate = useNavigate(); // Hook για πλοήγηση
  const [user, setUser] = useState(null);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [activeTab, setActiveTab] = useState('info'); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ID: u4 (Chill Guy)
    const userId = 'u4'; 

    fetch(`http://localhost:5000/users/${userId}`)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        if (data.owner_details?.pets?.length > 0) {
            setSelectedPetId(data.owner_details.pets[0].pet_id);
        }
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  const selectedPet = user?.owner_details?.pets?.find(p => p.pet_id === selectedPetId);

  const translate = (text) => {
      const map = { 'dog': 'Σκύλος', 'cat': 'Γάτα', 'male': 'Αρσενικό', 'female': 'Θηλυκό' };
      return map[text] || text; 
  };

  // --- ΛΕΙΤΟΥΡΓΙΑ ΔΗΛΩΣΗΣ ΕΞΑΦΑΝΙΣΗΣ ---
  const handleReportMissing = () => {
      if (!selectedPet) return;

      // Μετατροπή ειδών για τη φόρμα (αν είναι αποθηκευμένα ως "Σκύλος" στη βάση, η φόρμα θέλει "dog")
      let speciesCode = 'other';
      if (selectedPet.species === 'Σκύλος' || selectedPet.species === 'dog') speciesCode = 'dog';
      if (selectedPet.species === 'Γάτα' || selectedPet.species === 'cat') speciesCode = 'cat';

      // Ανακατεύθυνση στη σελίδα MissingPets ΜΕ τα δεδομένα του ζώου
      navigate('/missing-pets', {
          state: {
              isReportMode: true, // Εντολή να ανοίξει ο Wizard
              petData: {
                  status: 'missing',
                  name: selectedPet.name,
                  species: speciesCode,
                  breed: selectedPet.breed,
                  color: selectedPet.color,
                  gender: selectedPet.gender,
                  microchip: selectedPet.microchip,
                  image: selectedPet.image,
                  ownerPhone: user.phone // Παίρνουμε και το τηλέφωνο του ιδιοκτήτη
              }
          }
      });
  };

  if (loading) return <div>Φόρτωση...</div>;

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "το Κατοικίδιο μου", url: null }]} />
      
      <div className="main-content-layout" style={{display:'flex', minHeight:'80vh'}}>
        <div style={{width:'250px', flexShrink:0}}>
            <OwnerNavbar />
        </div>

        <div style={{flex:1, padding:'40px', background:'#fdfdfd'}}>
            
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'30px'}}>
                <h1 style={{color:'#81d4fa', fontSize:'2.5rem', margin:0, fontWeight:'bold', opacity:0.7}}>το Κατοικίδιο μου</h1>
                
                <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                    <span style={{fontWeight:'bold', color:'#555'}}>Επίλεξε Κατοικίδιο:</span>
                    <select 
                        value={selectedPetId} 
                        onChange={(e) => setSelectedPetId(e.target.value)}
                        style={{padding:'10px', borderRadius:'8px', border:'1px solid #ccc', fontSize:'1rem', minWidth:'200px'}}
                    >
                        {user?.owner_details?.pets?.map(pet => (
                            <option key={pet.pet_id} value={pet.pet_id}>{pet.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {selectedPet ? (
                <>
                    <div style={{display:'flex', gap:'10px', marginBottom:'20px', borderBottom:'2px solid #eee', paddingBottom:'10px'}}>
                        <button onClick={() => setActiveTab('info')} style={{...styles.tabBtn, background: activeTab==='info'?'#fff3e0':'transparent', color: activeTab==='info'?'#e65100':'#666', borderBottom: activeTab==='info'?'3px solid #e65100':'none'}}><FileText size={18}/> Βασικά Στοιχεία</button>
                        <button onClick={() => setActiveTab('health')} style={{...styles.tabBtn, background: activeTab==='health'?'#fff3e0':'transparent', color: activeTab==='health'?'#e65100':'#666', borderBottom: activeTab==='health'?'3px solid #e65100':'none'}}><Syringe size={18}/> Βιβλιάριο Υγείας</button>
                        <button onClick={() => setActiveTab('history')} style={{...styles.tabBtn, background: activeTab==='history'?'#fff3e0':'transparent', color: activeTab==='history'?'#e65100':'#666', borderBottom: activeTab==='history'?'3px solid #e65100':'none'}}><Calendar size={18}/> Ιστορικό Επισκέψεων</button>
                    </div>

                    {activeTab === 'info' && (
                        <div style={{display:'flex', gap:'30px', flexWrap:'wrap', animation:'fadeIn 0.5s'}}>
                            
                            {/* ΦΩΤΟΓΡΑΦΙΑ */}
                            <div style={{flex:'0 0 250px'}}>
                                <img src={selectedPet.image} alt={selectedPet.name} style={{width:'100%', height:'250px', objectFit:'cover', borderRadius:'12px', boxShadow:'0 4px 10px rgba(0,0,0,0.1)'}} onError={(e) => e.target.src = 'https://via.placeholder.com/250'}/>
                                
                                {/* ΚΟΥΜΠΙ ΔΗΛΩΣΗΣ (ΧΩΡΙΣ QR ΠΛΕΟΝ) */}
                                <button 
                                    onClick={handleReportMissing}
                                    style={{marginTop:'20px', width:'100%', padding:'15px', background:'#d32f2f', color:'white', border:'none', borderRadius:'8px', fontWeight:'bold', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', fontSize:'1rem', boxShadow:'0 4px 10px rgba(211, 47, 47, 0.3)'}}>
                                    <AlertTriangle size={20}/> Δήλωση Εξαφάνισης
                                </button>
                            </div>

                            {/* ΣΤΟΙΧΕΙΑ */}
                            <div style={{flex:1, minWidth:'300px'}}>
                                <div style={styles.detailRow}><span style={styles.label}>Όνομα:</span> <span style={styles.value}>{selectedPet.name}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Είδος:</span> <span style={styles.value}>{translate(selectedPet.species)}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Ράτσα:</span> <span style={styles.value}>{selectedPet.breed}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Χρώμα:</span> <span style={styles.value}>{selectedPet.color}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Φύλο:</span> <span style={styles.value}>{translate(selectedPet.gender)}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Ημ. Γέννησης:</span> <span style={styles.value}>{selectedPet.birth_date}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Microchip:</span> <span style={styles.value}>{selectedPet.microchip}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Βάρος:</span> <span style={styles.value}>{selectedPet.weight_kg}</span></div>
                                <div style={styles.detailRow}><span style={styles.label}>Στειρωμένο:</span> <span style={styles.value}>{selectedPet.neutered ? 'Ναι' : 'Όχι'}</span></div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'health' && (
                        <div style={{animation:'fadeIn 0.5s'}}>
                            <h3 style={{color:'#00695c', marginBottom:'15px', display:'flex', alignItems:'center', gap:'10px'}}><Syringe size={20}/> Εμβολιασμοί</h3>
                            <table style={{width:'100%', borderCollapse:'collapse', background:'white', boxShadow:'0 2px 8px rgba(0,0,0,0.05)'}}>
                                <thead>
                                    <tr style={{background:'#e0f2f1', color:'#004d40'}}><th style={styles.th}>Ημερομηνία</th><th style={styles.th}>Σκεύασμα</th><th style={styles.th}>Αιτία</th><th style={styles.th}>Κτηνίατρος</th><th style={styles.th}>Επόμενη Δόση</th></tr>
                                </thead>
                                <tbody>
                                    {selectedPet.medical_history?.vaccines?.length > 0 ? ( selectedPet.medical_history.vaccines.map((v) => ( <tr key={v.id} style={{borderBottom:'1px solid #eee'}}><td style={styles.td}>{v.date}</td><td style={styles.td}><strong>{v.product}</strong></td><td style={styles.td}>{v.reason}</td><td style={styles.td}>{v.vet}</td><td style={styles.td}><span style={{color:'#d32f2f', fontWeight:'bold'}}>{v.next}</span></td></tr> )) ) : ( <tr><td colSpan="5" style={{padding:'20px', textAlign:'center'}}>Κενό.</td></tr> )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div style={{animation:'fadeIn 0.5s'}}>
                            <h3 style={{color:'#0277bd', marginBottom:'10px', marginTop:'0', display:'flex', alignItems:'center', gap:'10px'}}><Activity size={20}/> Επεμβάσεις</h3>
                            <table style={{width:'100%', borderCollapse:'collapse', background:'white', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', marginBottom:'30px'}}>
                                <thead><tr style={{background:'#e1f5fe', color:'#01579b'}}><th style={styles.th}>Ημερομηνία</th><th style={styles.th}>Επέμβαση</th><th style={styles.th}>Κτηνίατρος</th></tr></thead>
                                <tbody>{selectedPet.medical_history?.surgeries?.length > 0 ? ( selectedPet.medical_history.surgeries.map((s) => ( <tr key={s.id} style={{borderBottom:'1px solid #eee'}}><td style={styles.td}>{s.date}</td><td style={styles.td}><strong>{s.type}</strong></td><td style={styles.td}>{s.vet}</td></tr> )) ) : ( <tr><td colSpan="3" style={{padding:'15px', textAlign:'center', color:'#777'}}>Κενό.</td></tr> )}</tbody>
                            </table>
                            <h3 style={{color:'#558b2f', marginBottom:'10px', display:'flex', alignItems:'center', gap:'10px'}}><Stethoscope size={20}/> Εξετάσεις</h3>
                            <table style={{width:'100%', borderCollapse:'collapse', background:'white', boxShadow:'0 2px 8px rgba(0,0,0,0.05)'}}>
                                <thead><tr style={{background:'#f1f8e9', color:'#33691e'}}><th style={styles.th}>Ημερομηνία</th><th style={styles.th}>Εξέταση</th><th style={styles.th}>Κτηνίατρος</th><th style={styles.th}>Επανάληψη</th></tr></thead>
                                <tbody>{selectedPet.medical_history?.exams?.length > 0 ? ( selectedPet.medical_history.exams.map((e) => ( <tr key={e.id} style={{borderBottom:'1px solid #eee'}}><td style={styles.td}>{e.date}</td><td style={styles.td}><strong>{e.reason}</strong></td><td style={styles.td}>{e.vet}</td><td style={styles.td}>{e.next}</td></tr> )) ) : ( <tr><td colSpan="4" style={{padding:'15px', textAlign:'center', color:'#777'}}>Κενό.</td></tr> )}</tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : ( <div style={{padding:'40px', textAlign:'center', color:'#777', background:'#eee', borderRadius:'10px'}}>Δεν βρέθηκαν κατοικίδια.</div> )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    detailRow: { display: 'flex', alignItems: 'center', background: '#fff3e0', padding: '12px 15px', marginBottom: '10px', borderRadius: '8px' },
    label: { width: '150px', fontWeight: 'bold', color: '#5d4037' },
    value: { flex: 1, color: '#333' },
    tabBtn: { padding: '10px 20px', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' },
    th: { padding: '12px 15px', textAlign: 'left', fontSize: '0.9rem', fontWeight: 'bold' },
    td: { padding: '12px 15px', fontSize: '0.95rem', color: '#444' }
};

export default OwnerPetsPage;