import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, Calendar, CheckCircle, AlertTriangle, Home, Trash2 } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import { useAuth } from '../../components/AuthContext'; // Χρειαζόμαστε τον χρήστη για να βρούμε τα ζώα του
import '../../styles/SubPages.css';

const OwnerFormsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Αν υπάρχει sightingData στο state, σημαίνει ότι ήρθαμε από notification
  const sighting = location.state?.sightingData;

  const [loading, setLoading] = useState(false);
  const [myMissingPets, setMyMissingPets] = useState([]); // Λίστα με τα αγνοούμενα του χρήστη

  // --- 1. FETCH MISSING PETS (Αν δεν έχουμε έρθει από notification) ---
  useEffect(() => {
      if (!sighting && user) {
          fetch('http://localhost:5000/pets') // Παίρνουμε όλα τα αγνοούμενα
              .then(res => res.json())
              .then(data => {
                  // Φιλτράρουμε αυτά που ανήκουν στον χρήστη (με βάση το τηλέφωνο)
                  const myMissing = data.filter(p => p.ownerPhone === user.phone);
                  setMyMissingPets(myMissing);
              })
              .catch(err => console.error("Error fetching pets:", err));
      }
  }, [sighting, user]);


  // --- LOGIC A: ΕΠΙΒΕΒΑΙΩΣΗ ΑΠΟ SIGHTING (ΤΡΙΤΟΣ ΤΟ ΒΡΗΚΕ) ---
  const handleConfirmFoundFromSighting = async () => {
      if(!window.confirm("Είστε σίγουρος ότι παραλάβατε το κατοικίδιο; Η αγγελία εξαφάνισης θα διαγραφεί.")) return;
      
      setLoading(true);
      try {
          // 1. Διαγραφή από τα αγνοούμενα (/pets)
          await fetch(`http://localhost:5000/pets/${sighting.petId}`, { method: 'DELETE' });

          // 2. Διαγραφή της αναφοράς (/sightings)
          await fetch(`http://localhost:5000/sightings/${sighting.id}`, { method: 'DELETE' });

          alert("Η διαδικασία ολοκληρώθηκε! Το κατοικίδιο αφαιρέθηκε από τα αγνοούμενα.");
          navigate('/owner');

      } catch (err) {
          console.error(err);
          alert("Σφάλμα κατά την ενημέρωση.");
      } finally {
          setLoading(false);
      }
  };

  // --- LOGIC B: ΑΥΤΟ-ΔΗΛΩΣΗ ΕΥΡΕΣΗΣ (ΤΟ ΒΡΗΚΑ ΜΟΝΟΣ ΜΟΥ) ---
  const handleSelfReturn = async (petId) => {
      if(!window.confirm("Βρήκατε το κατοικίδιο και θέλετε να κατεβάσετε την αγγελία;")) return;

      setLoading(true);
      try {
          // Διαγραφή ΜΟΝΟ από τα αγνοούμενα
          await fetch(`http://localhost:5000/pets/${petId}`, { method: 'DELETE' });
          
          // Ανανέωση της λίστας τοπικά
          setMyMissingPets(prev => prev.filter(p => p.id !== petId));
          
          alert("Υπέροχα νέα! Η αγγελία διαγράφηκε επιτυχώς.");
      } catch (err) {
          console.error(err);
          alert("Σφάλμα δικτύου.");
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Δηλώσεις & Ενέργειες", url: null }]} />
      
      <div className="main-content-layout" style={{display:'flex', minHeight:'80vh'}}>
        <div style={{width:'250px', flexShrink:0}}>
            <VetNavbar />
        </div>

        <div style={{flex:1, padding:'40px', background:'#f8f9fa'}}>
            
            {/* ΠΕΡΙΠΤΩΣΗ 1: ΗΡΘΑΜΕ ΑΠΟ NOTIFICATION (SIGHTING) */}
            {sighting ? (
                <div style={{background:'white', padding:'30px', borderRadius:'12px', boxShadow:'0 2px 10px rgba(0,0,0,0.05)', maxWidth:'800px', margin:'0 auto'}}>
                    <h1 style={{color:'#2e7d32', display:'flex', alignItems:'center', gap:'10px', marginBottom:'30px'}}>
                        <CheckCircle size={32}/> Αναφορά Εντοπισμού
                    </h1>
                    <div style={{background:'#e8f5e9', padding:'20px', borderRadius:'8px', border:'1px solid #c8e6c9', marginBottom:'30px'}}>
                        <h3 style={{margin:'0 0 15px 0', color:'#1b5e20'}}>Στοιχεία Ευρέτη</h3>
                        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px'}}>
                            <div style={styles.infoItem}><User size={18} color="#666"/><div><span style={styles.label}>Όνομα:</span><div style={styles.value}>{sighting.reporterFirstName} {sighting.reporterLastName}</div></div></div>
                            <div style={styles.infoItem}><Phone size={18} color="#666"/><div><span style={styles.label}>Τηλέφωνο:</span><div style={styles.value}>{sighting.reporterPhone}</div></div></div>
                            <div style={styles.infoItem}><MapPin size={18} color="#666"/><div><span style={styles.label}>Τοποθεσία:</span><div style={styles.value}>{sighting.foundLocation}</div></div></div>
                            <div style={styles.infoItem}><Calendar size={18} color="#666"/><div><span style={styles.label}>Ημερομηνία:</span><div style={styles.value}>{sighting.dateReported}</div></div></div>
                        </div>
                        <div style={{marginTop:'20px'}}><span style={styles.label}>Σχόλια:</span><div style={{background:'white', padding:'15px', borderRadius:'6px', marginTop:'5px', border:'1px solid #ddd'}}>{sighting.comments || "-"}</div></div>
                    </div>
                    <div style={{textAlign:'center'}}>
                        <button onClick={handleConfirmFoundFromSighting} disabled={loading} style={{background: loading ? '#ccc' : '#2e7d32', color:'white', border:'none', padding:'15px 30px', borderRadius:'8px', fontSize:'1.1rem', fontWeight:'bold', cursor: loading ? 'not-allowed' : 'pointer', display:'inline-flex', alignItems:'center', gap:'10px', boxShadow:'0 4px 10px rgba(46, 125, 50, 0.3)'}}>
                            {loading ? "Επεξεργασία..." : <><CheckCircle/> Επιβεβαίωση & Κλείσιμο</>}
                        </button>
                    </div>
                </div>
            ) : (
                
            /* ΠΕΡΙΠΤΩΣΗ 2: ΗΡΘΑΜΕ ΑΠΟ ΤΟ ΜΕΝΟΥ (ΛΙΣΤΑ ΑΓΝΟΟΥΜΕΝΩΝ ΜΟΥ) */
                <div style={{maxWidth:'900px', margin:'0 auto'}}>
                    <h2 style={{color:'#333', marginBottom:'20px', borderBottom:'2px solid #2196F3', paddingBottom:'10px'}}>
                        Οι Ενεργές Δηλώσεις μου
                    </h2>

                    {myMissingPets.length === 0 ? (
                        <div style={{textAlign:'center', padding:'50px', background:'white', borderRadius:'12px', color:'#666'}}>
                            <CheckCircle size={48} color="#4CAF50" style={{marginBottom:'10px'}}/>
                            <h3>Κανένα αγνοούμενο κατοικίδιο!</h3>
                            <p>Δεν έχετε ενεργές αγγελίες εξαφάνισης αυτή τη στιγμή.</p>
                        </div>
                    ) : (
                        <div style={{display:'grid', gap:'20px'}}>
                            {myMissingPets.map(pet => (
                                <div key={pet.id} style={{display:'flex', background:'white', padding:'20px', borderRadius:'12px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', alignItems:'center', gap:'20px', borderLeft:'5px solid #d32f2f'}}>
                                    <img src={pet.image} alt={pet.name} style={{width:'80px', height:'80px', objectFit:'cover', borderRadius:'50%'}} onError={e=>e.target.style.display='none'}/>
                                    <div style={{flex:1}}>
                                        <h3 style={{margin:'0 0 5px 0'}}>{pet.name}</h3>
                                        <div style={{color:'#666', fontSize:'0.9rem'}}><MapPin size={14} style={{verticalAlign:'middle'}}/> Χάθηκε: {pet.location}</div>
                                        <div style={{color:'#666', fontSize:'0.9rem'}}><Calendar size={14} style={{verticalAlign:'middle'}}/> Ημερ/νία: {pet.date}</div>
                                    </div>
                                    
                                    {/* ΚΟΥΜΠΙ ΑΥΤΟ-ΔΗΛΩΣΗΣ ΕΥΡΕΣΗΣ */}
                                    <button 
                                        onClick={() => handleSelfReturn(pet.id)}
                                        disabled={loading}
                                        style={{
                                            background:'#4CAF50', color:'white', border:'none', 
                                            padding:'10px 20px', borderRadius:'6px', cursor:'pointer', 
                                            fontWeight:'bold', display:'flex', alignItems:'center', gap:'5px',
                                            boxShadow:'0 2px 5px rgba(76, 175, 80, 0.3)'
                                        }}
                                    >
                                        <Home size={18}/> Το Βρήκα / Επέστρεψε
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    infoItem: { display:'flex', alignItems:'flex-start', gap:'10px' },
    label: { fontSize:'0.85rem', color:'#666', fontWeight:'bold', display:'block' },
    value: { fontSize:'1.1rem', fontWeight:'500', color:'#333' }
};

export default OwnerFormsPage;