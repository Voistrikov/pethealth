import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // 1. Προσθήκη useLocation
import { Printer, Stethoscope, AlertTriangle, ArrowLeft } from 'lucide-react';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import MiniPetInfoCard from '../../components/MiniPetInfoCard';
import OwnerPetDetailView from '../../components/owner/OwnerPetDetailView';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const OwnerPetsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // 2. Λήψη του location object

  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // 3. State για το ποια καρτέλα θα ανοίξει (info, health, history)
  const [initialTab, setInitialTab] = useState('info');

  // --- Fetch Data ---
  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const fetchPets = async () => {
      try {
        const res = await fetch(`http://localhost:5000/users/${user.id}`);
        const data = await res.json();
        const ownerPets = data.owner_details?.pets || [];

        setPets(ownerPets);

        // --- 4. ΛΟΓΙΚΗ ΕΠΙΛΟΓΗΣ (Deep Linking) ---
        // Ελέγχουμε αν ήρθαμε από την Αρχική με συγκεκριμένο στόχο
        if (location.state && location.state.targetPetId) {
            // Βρίσκουμε το ζώο που ζητήθηκε
            const target = ownerPets.find(p => p.pet_id === location.state.targetPetId);
            
            if (target) {
                setSelectedPet(target);
                
                // Αν ζητήθηκε συγκεκριμένη καρτέλα (π.χ. 'health'), τη ρυθμίζουμε
                if (location.state.targetTab) {
                    setInitialTab(location.state.targetTab);
                }
            }
        } 
        // Αν δεν ζητήθηκε συγκεκριμένο, αλλά ο χρήστης έχει μόνο 1 ζώο, το επιλέγουμε αυτόματα
        else if (ownerPets.length === 1) {
            setSelectedPet(ownerPets[0]);
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPets();
  }, [user, location.state]); // Προσθήκη location.state στα dependencies για να τρέχει όταν αλλάζει

  const handleBackToList = () => {
    setSelectedPet(null);
    setInitialTab('info'); // Reset στο info όταν γυρνάμε πίσω
  };

  const handlePetUpdate = (updatedPet) => {
    const updatedList = pets.map(p => p.pet_id === updatedPet.pet_id ? updatedPet : p);
    setPets(updatedList);
    setSelectedPet(updatedPet);
  };

  // --- Handlers Κουμπιών ---
  const handlePrint = () => {
    window.print();
  };

  const handleBookVisit = () => {
    if (selectedPet) navigate(`/book-appointment/${selectedPet.microchip}`);
  };

  const handleReportMissing = () => {
    if (!selectedPet) return;
    let speciesCode = 'other';
    const s = selectedPet.species?.toLowerCase();
    if (s === 'σκύλος' || s === 'dog') speciesCode = 'dog';
    if (s === 'γάτα' || s === 'cat') speciesCode = 'cat';

    navigate('/missing-pets', {
      state: {
        isReportMode: true,
        petData: { ...selectedPet, species: speciesCode, ownerPhone: user?.phone }
      }
    });
  };

  if (loading) return <div className="loading-screen">Φόρτωση...</div>;

  const btnStyle = (bg) => ({
    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px',
    border: 'none', borderRadius: '6px', cursor: 'pointer',
    fontWeight: '600', fontSize: '0.9rem', color: 'white', background: bg,
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  });

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Κατοικίδια μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px 40px', marginTop: '20px', marginLeft: '250px', maxWidth: '1200px' }}>
          
          {/* --- Header Row --- */}
          <div className="no-print" style={{
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '20px',
            borderBottom: selectedPet ? '1px solid #eee' : 'none',
            paddingBottom: selectedPet ? '20px' : '0'
          }}>
            
            <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
               {pets.length > 1 && selectedPet && (
                  <button onClick={handleBackToList} style={{background:'none', border:'none', cursor:'pointer', color:'#666', display:'flex', alignItems:'center'}}>
                      <ArrowLeft size={24}/>
                  </button>
               )}
               
               <h1 className="dashboard-title" style={{ 
                 margin: 0, 
                 fontSize: '2.5rem', 
                 color: '#87CEEB', 
                 fontFamily: 'Segoe UI'
               }}>
                 {selectedPet ? selectedPet.name : 'τα Κατοικίδια μου'}
               </h1>
            </div>

            {selectedPet && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handlePrint} style={btnStyle('#607d8b')}>
                  <Printer size={18} /> Εκτύπωση
                </button>
                <button onClick={handleBookVisit} style={btnStyle('#00bcd4')}>
                  <Stethoscope size={18} /> Νέα Επίσκεψη
                </button>
                <button onClick={handleReportMissing} style={btnStyle('#d32f2f')}>
                  <AlertTriangle size={18} /> Δήλωση Εξαφάνισης
                </button>
              </div>
            )}
          </div>

          {/* --- Περιεχόμενο --- */}
          
          {/* Λίστα (αν δεν έχει επιλεγεί κανένα) */}
          {pets.length > 1 && !selectedPet && (
            <div className="pets-grid-container" style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'flex-start' }}>
              {pets.map(pet => (
                <div key={pet.pet_id} onClick={() => setSelectedPet(pet)} style={{ cursor: 'pointer' }}>
                  <div style={{ pointerEvents: 'none' }}>
                    <MiniPetInfoCard pet={pet} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Προβολή Λεπτομερειών */}
          {selectedPet && (
            <OwnerPetDetailView
              pet={selectedPet}
              onUpdate={handlePetUpdate}
              initialTab={initialTab} // 5. Περνάμε το initialTab στο DetailView
            />
          )}

          {pets.length === 0 && <div className="no-pets">Δεν βρέθηκαν κατοικίδια.</div>}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default OwnerPetsPage;