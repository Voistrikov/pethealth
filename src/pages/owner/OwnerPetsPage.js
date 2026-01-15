import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import MiniPetInfoCard from '../../components/MiniPetInfoCard'; // Για τη λίστα
import OwnerPetDetailView from '../../components/OwnerPetDetailView'; // Το νέο component λεπτομερειών
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const OwnerPetsPage = () => {
  const { user } = useAuth();
  const location = useLocation(); // Hook για να διαβάσουμε το state
  
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  
  // Νέο State για να καθορίζουμε ποιο tab θα ανοίξει (default: 'info')
  const [initialTab, setInitialTab] = useState('info'); 
  
  const [loading, setLoading] = useState(true);

  // --- Fetch Data ---
  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const fetchPets = async () => {
      try {
        const res = await fetch(`http://localhost:5000/users/${user.id}`);
        const data = await res.json();
        const ownerPets = data.owner_details?.pets || [];

        setPets(ownerPets);

        // --- ΛΟΓΙΚΗ ΕΠΙΛΟΓΗΣ ---
        // 1. Έλεγχος αν ήρθαμε από την Αρχική με συγκεκριμένο στόχο
        if (location.state?.targetPetId) {
            const target = ownerPets.find(p => p.pet_id === location.state.targetPetId);
            if (target) {
                setSelectedPet(target);
                // Αν ζητήθηκε συγκεκριμένο tab (π.χ. 'health'), το θέτουμε
                if (location.state.targetTab) {
                    setInitialTab(location.state.targetTab);
                }
            }
        } 
        // 2. Αν δεν υπάρχει target, και έχουμε μόνο 1 ζώο, το επιλέγουμε αυτόματα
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
  }, [user, location.state]); // Προσθήκη location.state στα dependencies

  // --- Handler για επιστροφή στη λίστα (αν έχει πολλά ζώα) ---
  const handleBackToList = () => {
    setSelectedPet(null);
  };

  // --- Handler για ενημέρωση ονόματος (Refresh local state) ---
  const handlePetUpdate = (updatedPet) => {
    const updatedList = pets.map(p => p.pet_id === updatedPet.pet_id ? updatedPet : p);
    setPets(updatedList);
    setSelectedPet(updatedPet); // Ενημερώνουμε και το επιλεγμένο για να φανεί η αλλαγή άμεσα
  };

  if (loading) return <div className="loading-screen">Φόρτωση...</div>;

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Κατοικίδια μου", url: null }]} />

      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>

        <main className="dashboard-main" style={{ padding: '30px' }}>
          <h1 className="page-title" style={{ fontFamily: 'Segoe UI', marginTop: '10px', marginLeft: '260px' }}>τα Κατοικίδια μου</h1>

          {/* ΠΕΡΙΠΤΩΣΗ 1: Λίστα (αν υπάρχουν πολλά και δεν έχει επιλεγεί κανένα) */}
          {pets.length > 1 && !selectedPet && (
            <>
              {/* Προσθήκη justifyContent: 'center' για να πάνε στη μέση */}
              <div className="pets-grid-container" style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '30px',
                marginTop: '40px',
                justifyContent: 'center' /* <--- ΕΔΩ ΕΙΝΑΙ Η ΑΛΛΑΓΗ */
              }}>
                {pets.map(pet => (
                  <div key={pet.pet_id} onClick={() => setSelectedPet(pet)} style={{ cursor: 'pointer' }}>
                    <div style={{ pointerEvents: 'none' }}>
                      <MiniPetInfoCard pet={pet} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ΠΕΡΙΠΤΩΣΗ 2: Προβολή Λεπτομερειών (Αυτόματα αν 1 pet, ή μετά από κλικ) */}
          {selectedPet && (
            <OwnerPetDetailView
              pet={selectedPet}
              initialTab={initialTab} // <--- ΠΕΡΝΑΜΕ ΤΟ PROP ΕΔΩ
              onBack={pets.length > 1 ? handleBackToList : null}
              onUpdate={handlePetUpdate}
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