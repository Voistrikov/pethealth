import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import OwnerNavbar from '../../components/OwnerNavbar'; 
import MiniPetInfoCard from '../../components/MiniPetInfoCard';

// Context
import { useAuth } from '../../components/AuthContext'; 

// Image
import ownerHeroIllustration from '../../assets/owner_hero_small.png';

const OwnerHomePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    
    // Ref για το container του carousel
    const sliderRef = useRef(null);

    // State
    const [ownerData, setOwnerData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // State για εμφάνιση/απόκρυψη βελών
    const [showArrows, setShowArrows] = useState(false);

    // --- Logic 1: Fetch Data ---
    useEffect(() => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        const fetchFreshUserData = async () => {
            try {
                // Προσοχή: Θύρα 5000 για json-server
                const response = await fetch(`http://localhost:5000/users/${user.id}`);
                
                if (!response.ok) {
                    throw new Error('Αποτυχία φόρτωσης δεδομένων');
                }

                const freshUser = await response.json();
                setOwnerData(freshUser);

            } catch (err) {
                console.error("Error fetching data:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchFreshUserData();
    }, [user]);

    const myPets = ownerData?.owner_details?.pets || user?.owner_details?.pets || [];

    // --- Logic 2: Check Scroll (Για τα βελάκια) ---
    const checkScrollable = () => {
        if (sliderRef.current) {
            const { scrollWidth, clientWidth } = sliderRef.current;
            // Εμφάνισε βέλη μόνο αν το περιεχόμενο είναι μεγαλύτερο από το ορατό πλαίσιο
            // ΚΑΙ αν έχουμε πάνω από 1 κατοικίδιο (για σιγουριά)
            setShowArrows(scrollWidth > clientWidth && myPets.length > 1);
        }
    };

    // Έλεγχος όταν φορτώσουν τα pets ή όταν αλλάξει μέγεθος το παράθυρο
    useEffect(() => {
        checkScrollable();
        window.addEventListener('resize', checkScrollable);
        return () => window.removeEventListener('resize', checkScrollable);
    }, [myPets, isLoading]);


    // --- Logic 3: Carousel Navigation ---
    const slideLeft = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
        }
    };

    const slideRight = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
        }
    };

    // --- Handlers ---
    const handleHealthRecordClick = (pet) => {
        navigate(`/health-record/${pet.microchip}`);
    };

    const handleVetVisitClick = (pet) => {
        navigate(`/book-appointment/${pet.microchip}`);
    };

    // --- Styles ---
    const styles = `
        /* Γενικά Layout */
        .dashboard-bg { background-color: #f4f6f9; min-height: 100vh; }
        .dashboard-layout { display: flex; justify-content: center; padding-left: 250px; }
        .dashboard-main { width: 100%; max-width: 1600px; }

        /* Hero Section */
        .owner-dashboard-hero {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: white;
            padding: 40px;
            border-radius: 12px;
            margin-bottom: 20px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.02);
            margin-top: 0px;
            min-height: 400px;
            overflow: hidden; 
        }

        .hero-content-area {
            flex: 1;
            min-width: 0; 
            margin-right: 20px;
        }

        .dashboard-title { font-size: 3rem; font-weight: 700; margin-top: -10px; margin-bottom: 10px; }
        .owner-title { color: #87CEEB; }
        .welcome-subtitle p { font-size: 1.2rem; color: #555; font-weight: 600; margin-bottom: 5px; }
        .welcome-subtitle span { font-size: 1rem; color: #888; }

        /* --- Carousel Styles --- */
        .carousel-wrapper {
            position: relative;
            display: flex;
            align-items: center;
            margin-top: 30px;
            max-width: 900px;
        }

        .carousel-container {
            display: flex;
            gap: 20px;
            overflow-x: auto;
            scroll-behavior: smooth;
            padding: 10px 5px;
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none;  /* IE */
        }
        
        .carousel-container::-webkit-scrollbar { display: none; }

        /* Styles κουμπιών με visibility logic */
        .slider-btn {
            background-color: white;
            border: 1px solid #eee;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            z-index: 10;
            color: #555;
            transition: all 0.2s ease;
            flex-shrink: 0;
        }

        .slider-btn:hover {
            background-color: #FFB085;
            color: white;
            border-color: #FFB085;
        }

        .slider-btn.left { margin-right: 10px; }
        .slider-btn.right { margin-left: 10px; }

        /* Hidden Class για να κρατάμε το layout σταθερό αν θέλουμε, ή conditional render */
        .slider-btn.hidden {
            opacity: 0;
            pointer-events: none;
            width: 0;
            margin: 0;
            border: none;
        }

        /* Hero Image */
        .hero-image-area { display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .hero-image-area img { max-width: 500px; height: auto; object-fit: contain; max-height: 400px; }

        /* Messages */
        .no-pets-message { color: #666; font-style: italic; margin-top: 20px; padding: 20px; background: #fff5f0; border-radius: 8px; border: 1px dashed #FFB085; }
        .loading-container { display: flex; justify-content: center; align-items: center; height: 300px; font-size: 1.2rem; color: #666; }

        /* Responsive */
        @media (max-width: 1300px) {
            .owner-dashboard-hero { flex-direction: column-reverse; text-align: center; height: auto; }
            .hero-content-area { margin-right: 0; width: 100%; display: flex; flex-direction: column; align-items: center; }
            .carousel-wrapper { width: 100%; justify-content: center; }
            .hero-image-area { margin-bottom: 30px; width: 100%; }
            .hero-image-area img { max-width: 70%; }
            .dashboard-layout { padding-left: 0; }
        }
    `;

    if (!user) {
        return <div className="dashboard-bg" style={{padding: '50px', textAlign: 'center'}}>Παρακαλώ συνδεθείτε.</div>;
    }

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
                            <div className="loading-container" style={{color: 'red'}}>Σφάλμα: {error}</div>
                        ) : (
                            <>
                                <div className="hero-content-area">
                                    <h1 className="dashboard-title owner-title">Ιδιοκτήτης</h1>

                                    {/* --- Carousel Area --- */}
                                    {myPets.length > 0 ? (
                                        <div className="carousel-wrapper">
                                            
                                            {/* Render Left Button only if needed */}
                                            {showArrows && (
                                                <button className="slider-btn left" onClick={slideLeft}>
                                                    <ChevronLeft size={24} />
                                                </button>
                                            )}

                                            {/* Scrollable Container */}
                                            <div className="carousel-container" ref={sliderRef}>
                                                {myPets.map((pet, index) => (
                                                    <div key={pet.microchip || index} style={{flex: '0 0 auto'}}>
                                                        <MiniPetInfoCard 
                                                            pet={pet}
                                                            onHealthRecordClick={handleHealthRecordClick}
                                                            onVetVisitClick={handleVetVisitClick}
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Render Right Button only if needed */}
                                            {showArrows && (
                                                <button className="slider-btn right" onClick={slideRight}>
                                                    <ChevronRight size={24} />
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="no-pets-message">
                                            <p>Δεν βρέθηκαν καταχωρημένα κατοικίδια.</p>
                                        </div>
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