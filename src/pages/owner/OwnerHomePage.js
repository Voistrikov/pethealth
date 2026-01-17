import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Bell, AlertTriangle } from 'lucide-react';

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import MiniPetInfoCard from '../../components/MiniPetInfoCard';

// Context
import { useAuth } from '../../components/AuthContext';

// Image
import ownerHeroIllustration from '../../assets/owner_hero_small.png';

const OwnerHomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const sliderRef = useRef(null);

  // State
  const [ownerData, setOwnerData] = useState(null);
  const [sightings, setSightings] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showArrows, setShowArrows] = useState(false);

  // --- Fetch Data ---
  useEffect(() => {
    if (!user) { setIsLoading(false); return; }

    const fetchData = async () => {
      try {
        const userRes = await fetch(`http://localhost:5000/users/${user.id}`);
        const userData = await userRes.json();
        setOwnerData(userData);

        const sightingsRes = await fetch('http://localhost:5000/sightings');
        const allSightings = await sightingsRes.json();

        // Κρατάμε τα sightings που ανήκουν σε αυτόν τον owner
        const myPets = userData.owner_details?.pets || [];
        const myPetIds = myPets.map(p => p.pet_id || p.id);
        const mySightings = allSightings.filter(s => myPetIds.includes(s.petId));
        
        setSightings(mySightings);

      } catch (err) {
        console.error("Error:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const myPets = ownerData?.owner_details?.pets || [];

  // --- Carousel Logic ---
  const checkScrollable = () => {
    if (sliderRef.current) {
      const { scrollWidth, clientWidth } = sliderRef.current;
      setShowArrows(scrollWidth > clientWidth && myPets.length > 1);
    }
  };

  useEffect(() => {
    checkScrollable();
    window.addEventListener('resize', checkScrollable);
    return () => window.removeEventListener('resize', checkScrollable);
  }, [myPets, isLoading]);

  const slideLeft = () => { if (sliderRef.current) sliderRef.current.scrollBy({ left: -320, behavior: 'smooth' }); };
  const slideRight = () => { if (sliderRef.current) sliderRef.current.scrollBy({ left: 320, behavior: 'smooth' }); };

  // --- Handlers ---
  const handleCardClick = (pet) => navigate('/owner/my-pets', { state: { targetPetId: pet.pet_id, targetTab: 'info' } });
  const handleHealthRecordClick = (pet) => navigate('/owner/my-pets', { state: { targetPetId: pet.pet_id, targetTab: 'health' } });
  const handleVetVisitClick = (pet) => navigate('/owner/my-appointments', { state: { targetPetId: pet.pet_id, targetTab: 'history' } });
  
  // Handler για το κόκκινο καμπανάκι
  const handleSightingClick = (e, sighting) => {
      e.stopPropagation(); // Να μην ανοίξει το προφίλ του ζώου, μόνο το notification
      navigate('/owner/forms', { state: { sightingData: sighting } });
  };

  // --- Styles ---
  const styles = `
        .dashboard-bg { background-color: #f4f6f9; min-height: 100vh; }
        .dashboard-layout { display: flex; justify-content: center; padding-left: 250px; }
        .dashboard-main { width: 100%; max-width: 1600px; padding: 20px; }

        .owner-dashboard-hero {
            display: flex; justify-content: space-between; align-items: center;
            background-color: white; padding: 40px; border-radius: 12px;
            margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.02);
            min-height: 400px; 
        }

        .hero-content-area { flex: 1; min-width: 0; margin-right: 40px; }
        .hero-image-area { flex: 1; display: flex; align-items: center; justify-content: center; }
        .hero-image-area img { max-width: 100%; height: auto; object-fit: contain; max-height: 400px; }

        .dashboard-title { font-size: 3rem; font-weight: 700; margin-bottom: 10px; color: #87CEEB; }
        
        /* Carousel Styles */
        .carousel-wrapper { position: relative; display: flex; align-items: center; margin-top: 30px; }
        .carousel-container { display: flex; gap: 20px; overflow-x: auto; scroll-behavior: smooth; padding: 20px 5px; scrollbar-width: none; }
        .carousel-container::-webkit-scrollbar { display: none; }
        
        .slider-btn { background: white; border: 1px solid #eee; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.1); color: #555; transition: all 0.2s; flex-shrink: 0; }
        .slider-btn:hover { background: #FFB085; color: white; border-color: #FFB085; }

        /* NOTIFICATION BADGE STYLE */
        .pet-notification-badge {
            position: absolute;
            top: -10px;
            right: -10px;
            width: 50px;
            height: 50px;
            background: #d32f2f; /* Έντονο κόκκινο */
            border: 3px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            z-index: 10;
            cursor: pointer;
            box-shadow: 0 4px 10px rgba(211, 47, 47, 0.4);
            animation: pulse 2s infinite;
        }
        
        .pet-notification-badge:hover {
            transform: scale(1.1);
            background: #b71c1c;
        }

        @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(211, 47, 47, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(211, 47, 47, 0); }
            100% { box-shadow: 0 0 0 0 rgba(211, 47, 47, 0); }
        }

        @media (max-width: 1300px) {
            .owner-dashboard-hero { flex-direction: column-reverse; text-align: center; }
            .hero-content-area { margin-right: 0; width: 100%; }
            .hero-image-area { margin-bottom: 30px; width: 100%; }
            .dashboard-layout { padding-left: 0; }
        }
    `;

  if (!user) return <div className="dashboard-bg" style={{ padding: '50px', textAlign: 'center' }}>Παρακαλώ συνδεθείτε.</div>;

  return (
    <div className="landing-container dashboard-bg">
      <style>{styles}</style>
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: null }]} />
      <OwnerNavbar />

      <div className="dashboard-layout">
        <main className="dashboard-main">
          
          <div className="owner-dashboard-hero">
            {isLoading ? (
              <div className="loading-container">Φόρτωση δεδομένων...</div>
            ) : error ? (
              <div className="loading-container" style={{ color: 'red' }}>Σφάλμα: {error}</div>
            ) : (
              <>
                <div className="hero-content-area">
                  <h1 className="dashboard-title">Καλώς ήρθατε, {ownerData.name}!</h1>
                  <p style={{color:'#666', fontSize:'1.1rem'}}>Δείτε τα κατοικίδιά σας και τις ειδοποιήσεις σας.</p>

                  {myPets.length > 0 ? (
                    <div className="carousel-wrapper">
                      {showArrows && <button className="slider-btn left" onClick={slideLeft}><ChevronLeft size={24} /></button>}
                      
                      <div className="carousel-container" ref={sliderRef}>
                        {myPets.map((pet, index) => {
                            // Ελέγχουμε αν υπάρχει sighting για αυτό το κατοικίδιο
                            const sighting = sightings.find(s => s.petId === pet.pet_id || s.petId === pet.id);

                            return (
                              <div key={pet.microchip || index} style={{ flex: '0 0 auto', position: 'relative' }}>
                                
                                {/* --- ΕΔΩ ΕΙΝΑΙ Η ΕΙΔΟΠΟΙΗΣΗ ΠΑΝΩ ΑΠΟ ΤΗΝ ΚΑΡΤΑ --- */}
                                {sighting && (
                                    <div 
                                        className="pet-notification-badge" 
                                        onClick={(e) => handleSightingClick(e, sighting)}
                                        title="Το κατοικίδιο βρέθηκε! Πατήστε εδώ."
                                    >
                                        <Bell size={24} fill="white" />
                                        <span style={{position:'absolute', top:'-5px', right:'-5px', background:'orange', width:'15px', height:'15px', borderRadius:'50%', border:'2px solid white'}}></span>
                                    </div>
                                )}

                                <MiniPetInfoCard
                                  pet={pet}
                                  onCardClick={handleCardClick}
                                  onHealthRecordClick={handleHealthRecordClick}
                                  onVetVisitClick={handleVetVisitClick}
                                />
                              </div>
                            );
                        })}
                      </div>

                      {showArrows && <button className="slider-btn right" onClick={slideRight}><ChevronRight size={24} /></button>}
                    </div>
                  ) : (
                    <div className="no-pets-message"><p>Δεν βρέθηκαν καταχωρημένα κατοικίδια.</p></div>
                  )}
                </div>

                <div className="hero-image-area">
                  <img src={ownerHeroIllustration} alt="Owner and Pets" />
                </div>
              </>
            )}
          </div>

        </main>
      </div>
      <Footer />
    </div>
  );
};

export default OwnerHomePage;