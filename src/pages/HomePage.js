import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, MapPin, Calendar } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../styles/HomePages.css';

// Import images
import hero_image from '../assets/hero_image.png';
import vetIcon from '../assets/vet.png';
import ownerIcon from '../assets/owner.png';
import missingIcon from '../assets/missing.png';

const HomePage = () => {
  const navigate = useNavigate();

  // State για τα πολλαπλά ανοιχτά FAQs
  const [openFaqs, setOpenFaqs] = useState([]);

  // State για τα αγνοούμενα κατοικίδια από τη βάση
  const [lostPets, setLostPets] = useState([]);

  const toggleFaq = (index) => {
    if (openFaqs.includes(index)) {
      setOpenFaqs(openFaqs.filter((i) => i !== index));
    } else {
      setOpenFaqs([...openFaqs, index]);
    }
  };

  // --- FETCH REAL DATA ---
  useEffect(() => {
    fetch('http://localhost:5000/pets')
      .then(res => res.json())
      .then(data => {
        // Φιλτράρουμε μόνο τα 'missing' και παίρνουμε τα 3 τελευταία (ή πρώτα)
        // ΑΛΛΑΓΗ ΕΔΩ: .slice(0, 3)
        const missing = data.filter(pet => pet.status === 'missing').slice(0, 3);
        setLostPets(missing);
      })
      .catch(err => console.error("Error fetching pets:", err));
  }, []);

  const featuresData = [
    {
      id: 1,
      icon: vetIcon,
      title: "Είσαι Κτηνίατρος;",
      description: "Παρακολούθησε και κατάγραψε εύκολα και γρήγορα την υγεία των ασθενών σου!",
      link: "/vet"
    },
    {
      id: 2,
      icon: ownerIcon,
      title: "Έχεις κατοικίδιο;",
      description: "Δες το βιβλιάριο υγείας του κατοικιδίου σου και βρες τον κατάλληλο Κτηνίατρο για τον τετράποδο φίλο σου!",
      link: "/owner"
    },
    {
      id: 3,
      icon: missingIcon,
      title: "Βρήκες κάποιο αγνοούμενο κατοικίδιο;",
      description: "Βρες την αγγελία της εξαφάνισης του κατοικιδίου και δήλωσε την εύρεσή του.",
      link: "/missing-pets"
    }
  ];

  const faqs = [
    { question: "Τι είναι το pethealth;", answer: "Το pethealth είναι μια πλατφόρμα καταγραφής και παρακολούθησης της υγείας των κατοικιδίων σας. Επίσης, μέσω της ειδικής καρτέλας 'Αγνοούμενα Κατοικίδια' δίνονται οι δυνατότητες ενημέρωσης και δήλωσης εύρεσης για κατοικίδια που έχουν εξαφανιστεί." },
    { question: "Ποιοι μπορούν να εγγραφούν στο pethealth;", answer: "Μπορούν να εγγραφούν ιδιοκτήτες κατοικιδίων, καθώς και κτηνίατροι με πιστοποιημένη επαγγελματική δράση." },
    { question: "Βρήκα κάποιο από τα αγνοούμενα κατοικίδια, τι κάνω;", answer: "Μπορείτε να μεταβείτε στην καρτέλα 'Αγνοούμενα Κατοικίδια' και εκεί, συμπληρώνοντας όσα στοιχεία γνωρίζετε για το κατοικίδιο, το αναζητείτε, το βρίσκετε και συμπληρώνετε μια 'Δήλωση Εύρεσης' για το κατοικίδιο." },
    { question: "Ποια στοιχεία δηλώνω αν βρω κάποιο αγνοούμενο κατοικίδιο;", answer: "Θα χρειαστεί να συμπληρώσετε κάποια προσωπικά στοιχεία, καθώς και να προσδιορίσετε την τοποθεσία εύρεσης του κατοικιδίου (προαιρετικά)." },
  ];

  // Handler για μετάβαση στη σελίδα Missing Pets
  const handleReportClick = (pet) => {
    navigate('/missing-pets');
  };

  return (
    <div className="landing-container">
      <Header />

      {/* --- HERO SECTION --- */}
      <div
        className="hero-container"
        style={{ backgroundImage: `url(${hero_image})` }}
      >
        <div className="hero-content">
          <h1>
            <span className="green-text">Η υγεία των κατοικιδίων,</span>
            <br />
            <span className="black-text">απλά και γρήγορα</span>
          </h1>
          <p>
            Όσα χρειάζεσαι για την παρακολούθηση της υγείας
            του τετράποδου φίλου σου.
          </p>
        </div>
      </div>

      {/* --- GREEN STRIP --- */}
      <div className="green-strip"></div>

      {/* --- MAIN CONTENT --- */}
      <main className="main-content">

        {/* Cards */}
        <div className="features-section">
          <div className="features-container">
            {featuresData.map((feature) => (
              <Link key={feature.id} to={feature.link} className="feature-card">
                <div className="feature-icon-wrapper">
                  <img src={feature.icon} alt={feature.title} />
                </div>
                <div className="feature-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* --- FAQ --- */}
        <div className="faq-section">
          <div className="section-header-row">
            <h2>Συχνές Ερωτήσεις</h2>
            <div className="green-line-divider"></div>
          </div>

          <div className="faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaqs.includes(index);
              return (
                <div key={index} className="faq-item">
                  <button onClick={() => toggleFaq(index)} className="faq-question">
                    <span>
                      {faq.question.split("pethealth").map((part, i, arr) => (
                        <React.Fragment key={i}>
                          {part}
                          {i < arr.length - 1 && <span className="highlight">pethealth</span>}
                        </React.Fragment>
                      ))}
                    </span>
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  {isOpen && (
                    <div className="faq-answer open">
                      <div className="answer-content">
                        {faq.answer}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* --- LOST PETS SECTION (REAL DATA - LIMIT 3) --- */}
        <div className="lost-pets-section">
          <div className="lost-pets-header">
            <div className="title-row">
              <h2>Χάθηκα...</h2>
              <div className="green-line"></div>
            </div>
            <p className="subtitle">αγνοούμενα κατοικίδια</p>
          </div>

          <div className="pets-grid">
            {lostPets.length > 0 ? (
              lostPets.map((pet) => (
                <div key={pet.id} className="pet-card">
                  <div className="pet-image-container">
                    {pet.image ? (
                      <img src={pet.image} alt={pet.name} className="pet-image" onError={(e) => e.target.style.display = 'none'} />
                    ) : (
                      <div className="pet-image-placeholder">
                        <img src={missingIcon} alt="Missing" />
                      </div>
                    )}
                  </div>

                  <div className="pet-info">
                    <h3>{pet.name}</h3>

                    <div className="info-row">
                      <MapPin size={16} className="icon" />
                      <span>{pet.location}</span>
                    </div>

                    <div className="info-row">
                      <Calendar size={16} className="icon" />
                      <span>{pet.date}</span>
                    </div>

                    {(pet.age || pet.size || pet.gender) && (
                      <div style={{
                        marginTop: '2px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        fontSize: '0.9rem',
                        color: '#666'
                      }}>
                        {pet.age && (
                          <div><span style={{ fontWeight: '600', color: '#555' }}>Ηλικία:</span> {pet.age}</div>
                        )}
                        {pet.size && (
                          <div><span style={{ fontWeight: '600', color: '#555' }}>Μέγεθος:</span> {pet.size}</div>
                        )}
                        {pet.gender && (
                          <div><span style={{ fontWeight: '600', color: '#555' }}>Φύλο:</span> {pet.gender}</div>
                        )}
                      </div>
                    )}

                    <button className="report-btn" onClick={() => handleReportClick(pet)}>
                      Αναφορά Εύρεσης
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', width: '100%', color: '#666' }}>Δεν υπάρχουν αγνοούμενα κατοικίδια αυτή τη στιγμή.</p>
            )}
          </div>

          <div className="cta-container">
            <button className="cta-btn" onClick={() => navigate('/missing-pets')}>Περισσότερες Αγγελίες</button>
          </div>
        </div>
      </main>

      <Footer />

    </div>
  );
};

export default HomePage;