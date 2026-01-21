import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Printer, Stethoscope, AlertTriangle, ArrowLeft, Plus, CheckCircle } from 'lucide-react';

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
  const location = useLocation();

  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [loading, setLoading] = useState(true);

  // State για το ποια καρτέλα θα ανοίξει (info, health, history)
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

        // --- Deep Linking Logic ---
        if (location.state && location.state.targetPetId) {
          const target = ownerPets.find(p => p.pet_id === location.state.targetPetId);
          if (target) {
            setSelectedPet(target);
            if (location.state.targetTab) {
              setInitialTab(location.state.targetTab);
            }
          }
        }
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
  }, [user, location.state]);

  // --- Handlers ---

  // 1. Γενικό κλικ στην κάρτα -> Ανοίγει το Info tab
  const handleCardClick = (pet) => {
    setInitialTab('info');
    setSelectedPet(pet);
  };

  // 2. Κλικ στο κουμπί Βιβλιάριο -> Ανοίγει το Health tab
  const handleHealthRecordClick = (pet) => {
    setInitialTab('health');
    setSelectedPet(pet);
  };

  // 3. Κλικ στο κουμπί Επίσκεψη (από τη μικρή κάρτα) -> Πηγαίνει στη σελίδα ραντεβού
  const handleMiniVetVisitClick = (pet) => {
    // Παράδειγμα πλοήγησης (προσαρμόστε ανάλογα με τη διαδρομή σας)
    navigate(`/owner/my-appointments/book-appointment/${pet.microchip}`);
  };

  const handleBackToList = () => {
    setSelectedPet(null);
    setInitialTab('info');
  };

  const handlePetUpdate = (updatedPet) => {
    const updatedList = pets.map(p => p.pet_id === updatedPet.pet_id ? updatedPet : p);
    setPets(updatedList);
    setSelectedPet(updatedPet);
  };

  // --- Top Bar Handlers ---
  const handlePrint = () => window.print();

  const handleBookVisit = () => {
    if (selectedPet) navigate(`/owner/my-appointments/book-appointment/${selectedPet.microchip}`);
  };

  const handleReportClick = (petArg) => {
    const targetPet = petArg || selectedPet;
    if (!targetPet) return;

    if (targetPet.status === 'missing') {
      // Αν είναι ήδη missing -> Πάμε να δηλώσουμε εύρεση (ανοίγουμε τα details του pet στα missing)
      navigate('/missing-pets', { state: { targetPetId: targetPet.pet_id } });
    } else {
      // Αν δεν είναι missing -> Πάμε να δηλώσουμε εξαφάνιση (ανοίγουμε wizard)
      let speciesCode = 'other';
      const s = targetPet.species?.toLowerCase();
      if (s === 'σκύλος' || s === 'dog') speciesCode = 'dog';
      if (s === 'γάτα' || s === 'cat') speciesCode = 'cat';

      navigate('/missing-pets', {
        state: {
          isReportMode: true,
          petData: { ...targetPet, species: speciesCode, ownerPhone: user?.phone, status: 'missing' }
        }
      });
    }
  };

  if (loading) return <div className="loading-screen">Φόρτωση...</div>;

  const btnStyle = (bg) => ({
    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px',
    border: 'none', borderRadius: '6px', cursor: 'pointer',
    fontWeight: '600', fontSize: '0.9rem', color: 'white', background: bg,
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  });

  return (
    <div className="landing-container dashboard-bg" style={{ backgroundColor: '#f8f9fa' }}>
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {pets.length > 1 && selectedPet && (
                <button onClick={handleBackToList} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }}>
                  <ArrowLeft size={24} />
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

            {selectedPet ? (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handlePrint} style={btnStyle('#607d8b')}>
                  <Printer size={18} /> Εκτύπωση
                </button>
                <button onClick={handleBookVisit} style={btnStyle('#00bcd4')}>
                  <Stethoscope size={18} /> Νέα Επίσκεψη
                </button>
                <button onClick={() => handleReportClick(selectedPet)} style={btnStyle(selectedPet.status === 'missing' ? '#fb8c00' : '#d32f2f')}>
                  {selectedPet.status === 'missing' ? (
                    <>
                      <CheckCircle size={18} /> Δήλωση Εύρεσης
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={18} /> Δήλωση Εξαφάνισης
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button onClick={() => navigate('/owner/my-appointments/book-appointment', { state: { isRegistration: true } })} style={btnStyle('#27AE60')}>
                <Plus size={18} /> Νέο Κατοικίδιο
              </button>
            )}
          </div>

          {/* --- Περιεχόμενο --- */}

          {/* Λίστα (αν δεν έχει επιλεγεί κανένα) */}
          {pets.length > 1 && !selectedPet && (
            <div className="pets-grid-container" style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'flex-start' }}>
              {pets.map(pet => (
                // ΑΦΑΙΡΕΣΑΜΕ ΤΟ wrapper div με pointerEvents: none
                // Πλέον χρησιμοποιούμε τα props του MiniPetInfoCard
                <MiniPetInfoCard
                  key={pet.pet_id}
                  pet={pet}
                  onCardClick={handleCardClick}
                  onHealthRecordClick={handleHealthRecordClick}
                  onVetVisitClick={handleMiniVetVisitClick}
                  onReportClick={handleReportClick}
                />
              ))}
            </div>
          )}

          {/* Προβολή Λεπτομερειών */}
          {selectedPet && (
            <OwnerPetDetailView
              pet={selectedPet}
              onUpdate={handlePetUpdate}
              initialTab={initialTab}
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