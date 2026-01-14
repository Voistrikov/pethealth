import React, { useState } from 'react';
import { ChevronUp, ChevronDown, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../styles/HomePages.css'; 

// Import images
import hero_image from '../assets/hero_image.png';
import vetIcon from '../assets/vet.png';
import ownerIcon from '../assets/owner.png';
import missingIcon from '../assets/missing.png';

const HomePage = () => {
  // State για τα πολλαπλά ανοιχτά FAQs
  const [openFaqs, setOpenFaqs] = useState([]);

  const toggleFaq = (index) => {
    if (openFaqs.includes(index)) {
      // Κλείσιμο
      setOpenFaqs(openFaqs.filter((i) => i !== index));
    } else {
      // Άνοιγμα
      setOpenFaqs([...openFaqs, index]);
    }
  };

  // --- DATA ARRAYS (Πρέπει να είναι έξω από την toggleFaq) ---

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
    { question: "Τι είναι το pethealth;", answer: "Το pethealth είναι μια πλατφόρμα..." },
    { question: "Ποιοι μπορούν να εγγραφούν στο pethealth;", answer: "Μπορούν να εγγραφούν..." },
    { question: "Βρήκα κάποιο από τα αγνοούμενα κατοικίδια, τι κάνω;", answer: "Επικοινωνήστε άμεσα..." },
    { question: "Ποια στοιχεία δηλώνω αν βρω κάποιο αγνοούμενο κατοικίδιο;", answer: "Θα χρειαστεί να δηλώσετε..." },
  ];

  const lostPets = [
    {
      id: 1,
      name: "Πριγκίπισσα",
      location: "Κυψέλη",
      date: "10/11/2025",
      image: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=300&q=80"
    },
    {
      id: 2,
      name: "Μπουλντόζας",
      location: "Σκρα",
      date: "9/11/2025",
      image: "https://images.unsplash.com/photo-1611003228941-98852ba62227?auto=format&fit=crop&w=300&q=80"
    },
    {
      id: 3,
      name: "Βίκτωρ",
      location: "Ηράκλειο",
      date: "7/11/2025",
      image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80"
    },
    {
      id: 4,
      name: "Ζάζου",
      location: "Αργυρούπολη",
      date: "3/11/2025",
      image: null
    }
  ];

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
              // ΔΙΟΡΘΩΣΗ: Ανοίγουμε άγκιστρα {} για να γράψουμε κώδικα (const isOpen)
              const isOpen = openFaqs.includes(index);
              
              // Επιστρέφουμε το JSX με return (...)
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

        {/* --- LOST PETS SECTION --- */}
        <div className="lost-pets-section">
          <div className="lost-pets-header">
            <div className="title-row">
              <h2>Χάθηκα...</h2>
              <div className="green-line"></div>
            </div>
            <p className="subtitle">αγνοούμενα κατοικίδια</p>
          </div>

          <div className="pets-grid">
            {lostPets.map((pet) => (
              <div key={pet.id} className="pet-card">
                <div className="pet-image-container">
                  {pet.image ? (
                    <img src={pet.image} alt={pet.name} className="pet-image" />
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

                  <button className="report-btn">Αναφορά Εύρεσης</button>
                </div>
              </div>
            ))}
          </div>

          <div className="cta-container">
            <button className="cta-btn">Περισσότερες Αγγελίες</button>
          </div>
        </div>
      </main>

      <Footer />

    </div>
  );
};

export default HomePage;