import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Bell, CheckCircle } from 'lucide-react'; // Πρόσθεσα εικονίδια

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
  const [sightings, setSightings] = useState([]); // Νέο state για τις αναφορές εύρεσης
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showArrows, setShowArrows] = useState(false);

  // --- Logic 1: Fetch Data & Sightings ---
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        // 1. Fetch User Data
        const userRes = await fetch(`http://localhost:5000/users/${user.id}`);
        if (!userRes.ok) throw new Error('Αποτυχία φόρτωσης χρήστη');
        const userData = await userRes.json();
        setOwnerData(userData);

        // 2. Fetch Sightings (Αναφορές Εύρεσης)
        // Ψάχνουμε αν υπάρχει sighting που ταιριάζει με κάποιο pet_id του χρήστη
        const sightingsRes = await fetch('http://localhost:5000/sightings');
        if (!sightingsRes.ok) throw new Error('Αποτυχία φόρτωσης αναφορών');
        const allSightings = await sightingsRes.json();

        // Φιλτράρισμα: Κρατάμε μόνο τα sightings που αφορούν τα ζώα αυτού του ιδιοκτήτη
        const myPetIds = userData.owner_details?.pets?.map(p => p.pet_id) || [];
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

  const myPets = ownerData?.owner_details?.pets || user?.owner_details?.pets || [];

  // --- Logic 2: Carousel Scroll Check ---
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

  // --- Logic 3: Carousel Navigation ---
  const slideLeft = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
  };

  const slideRight = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
  };

  // --- Handlers ---
  const handleCardClick = (pet) => navigate('/owner/my-pets', { state: { targetPetId: pet.pet_id, targetTab: 'info' } });
  const handleHealthRecordClick = (pet) => navigate('/owner/my-pets', { state: { targetPetId: pet.pet_id, targetTab: 'health' } });
  const handleVetVisitClick = (pet) => navigate('/owner/my-appointments', { state: { targetPetId: pet.pet_id, targetTab: 'history' } });

  // Handler για το κλικ στο Notification
  const handleNotificationClick = (sighting) => {
      navigate('/owner/forms', { state: { sightingData: sighting } });
  };

  // --- Styles ---
  const styles = `
        .dashboard-bg { background-color: #f4f6f9; min-height: 100vh; }
        .dashboard-layout { display: flex; justify-content: center; padding-left: 250px; }
        .dashboard-main { width: 100%; max-width: 1600px; padding: 20px; }

        .owner-dashboard-hero {
            display: flex; justify-content: space-between; align-items: flex-start; /* Changed alignment */
            background-color: white; padding: 40px; border-radius: 12px;
            margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.02);
            min-height: 400px; gap: 30px;
        }

        .hero-content-area { flex: 2; min-width: 0; }
        .hero-image-area { flex: 1; display: flex; align-items: center; justify-content: center; }
        .hero-image-area img { max-width: 100%; height: auto; object-fit: contain; max-height: 350px; }

        .dashboard-title { font-size: 3rem; font-weight: 700; margin-bottom: 10px; color: #87CEEB; }
        
        /* Carousel Styles */
        .carousel-wrapper { position: relative; display: flex; align-items: center; margin-top: 30px; }
        .carousel-container { display: flex; gap: 20px; overflow-x: auto; scroll-behavior: smooth; padding: 10px 5px; scrollbar-width: none; }
        .carousel-container::-webkit-scrollbar { display: none; }
        
        .slider-btn { background: white; border: 1px solid #eee; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.1); color: #555; transition: all 0.2s; flex-shrink: 0; }
        .slider-btn:hover { background: #FFB085; color: white; border-color: #FFB085; }

        /* Notification Panel Styles */
        .notification-panel {
            flex: 1; min-width: 300px; background: #fff5f0; 
            border: 1px solid #FFB085; border-radius: 12px; padding: 20px;
            align-self: stretch; /* Match height */
        }
        .notification-title { font-size: 1.2rem; font-weight: bold; color: #E65100; margin-bottom: 15px; display: flex; align-items: center; gap: 8px; }
        .notification-card {
            background: white; border-radius: 8px; padding: 15px; 
            box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 10px;
            border-left: 4px solid #FF9800; cursor: pointer; transition: transform 0.2s;
        }
        .notification-card:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
        .notif-pet-name { font-weight: bold; color: #333; }
        .notif-text { font-size: 0.9rem; color: #666; margin: 5px 0; }
        .notif-action { color: #2196F3; font-size: 0.85rem; font-weight: 600; text-decoration: underline; }

        @media (max-width: 1300px) {
            .owner-dashboard-hero { flex-direction: column; text-align: center; align-items: center; }
            .hero-image-area { display: none; } /* Hide image on smaller screens to save space */
            .notification-panel { width: 100%; margin-top: 20px; }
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
                {/* Left Side: Carousel & Info */}
                <div className="hero-content-area">
                  <h1 className="dashboard-title">Καλώς ήρθατε, {ownerData.name}!</h1>
                  
                  {myPets.length > 0 ? (
                    <div className="carousel-wrapper">
                      {showArrows && <button className="slider-btn left" onClick={slideLeft}><ChevronLeft size={24} /></button>}
                      <div className="carousel-container" ref={sliderRef}>
                        {myPets.map((pet, index) => (
                          <div key={pet.microchip || index} style={{ flex: '0 0 auto' }}>
                            <MiniPetInfoCard
                              pet={pet}
                              onCardClick={handleCardClick}
                              onHealthRecordClick={handleHealthRecordClick}
                              onVetVisitClick={handleVetVisitClick}
                            />
                          </div>
                        ))}
                      </div>
                      {showArrows && <button className="slider-btn right" onClick={slideRight}><ChevronRight size={24} /></button>}
                    </div>
                  ) : (
                    <div className="no-pets-message"><p>Δεν βρέθηκαν καταχωρημένα κατοικίδια.</p></div>
                  )}
                </div>

                {/* Right Side: Notifications or Image */}
                {sightings.length > 0 ? (
                    <div className="notification-panel">
                        <div className="notification-title"><Bell size={20}/> Ειδοποιήσεις Εύρεσης!</div>
                        {sightings.map(sighting => (
                            <div key={sighting.id} className="notification-card" onClick={() => handleNotificationClick(sighting)}>
                                <div className="notif-pet-name">Βρέθηκε ο/η {sighting.petName}!</div>
                                <p className="notif-text">Αναφορά από: {sighting.reporterFirstName} {sighting.reporterLastName}</p>
                                <p className="notif-text">Περιοχή: {sighting.foundLocation}</p>
                                <div className="notif-action">Πατήστε για λεπτομέρειες & επιβεβαίωση ></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="hero-image-area">
                        <img src={ownerHeroIllustration} alt="Owner and Pets" />
                    </div>
                )}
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