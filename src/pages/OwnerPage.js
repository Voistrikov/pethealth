import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
// Αλλαγή στο import του CSS
import '../styles/HomePages.css';

// Import images
import ownerHeroImage from '../assets/owner_hero.png';
import healthBooklet from '../assets/health_booklet.png';
import vetIcon from '../assets/vet.png';
import visitIcon from '../assets/visit.png';

const OwnerPage = () => {
  const [openFaqs, setOpenFaqs] = useState([]);

  const toggleFaq = (index) => {
    if (openFaqs.includes(index)) {
      setOpenFaqs(openFaqs.filter((i) => i !== index));
    } else {
      setOpenFaqs([...openFaqs, index]);
    }
  };

  // Δεδομένα Features για τον Ιδιοκτήτη
  const ownerFeatures = [
    {
      id: 1,
      icon: healthBooklet,
      titlePart1: "Τα πάντα για το ",
      titleHighlight: "κατοικίδιο",
      titlePart2: " σου σε ένα σημείο",
      points: [
        "Δες τον Βιβλιάριο Υγείας του κατοικιδίου σου με ένα κλικ"
      ],
      link: "/owner/my-pets"
    },
    {
      id: 2,
      icon: vetIcon,
      titlePart1: "Βρες τον κατάλληλο ",
      titleHighlight: "Κτηνίατρο",
      titlePart2: "",
      points: [
        "Επίλεξε τον Κτηνίατρο που επιθυμείς από τους εγγεγραμμένους επαγγελματίες μας και κλείσε ραντεβού εύκολα και γρήγορα"
      ],
      link: "/owner/my-appointments/find-vet"
    },
    {
      id: 3,
      icon: visitIcon,
      titlePart1: "Όλα τα ",
      titleHighlight: "ραντεβού",
      titlePart2: " σου οργανωμένα",
      points: [
        "Ενημερώσου για τους επόμενους εμβολιασμούς του κατοικιδίου σου",
        "Κλείσε, ακύρωσε ή επαναπρογραμμάτισε ραντεβού με τον Κτηνίατρο της επιλογής σου"
      ],
      link: "/owner/my-appointments"
    }
  ];

  // FAQs για τον Ιδιοκτήτη
  const ownerFaqs = [
    { question: "Τι μπορώ να κάνω με το pethealth;", answer: "Μέσω του pethealth μπορείτε να διαχειριστείτε το βιβλιάριο υγείας του ζώου σας και να κλείσετε ραντεβού." },
    { question: "Ποια στοιχεία χρειάζομαι για την εγγραφή μου στο pethealth;", answer: "Θα χρειαστείτε το email σας και βασικά στοιχεία επικοινωνίας." },
    { question: "Πώς κλείνω ραντεβού;", answer: "Αναζητήστε τον κτηνίατρο, επιλέξτε διαθέσιμη ώρα στο ημερολόγιο και κάντε κράτηση." },
    { question: "Ποια στοιχεία εμφανίζονται στα προφίλ των Κτηνιάτρων;", answer: "Εμφανίζονται το όνομα, η διεύθυνση ιατρείου, τηλέφωνο, ωράριο και αξιολογήσεις." },
    { question: "Πώς αναζητώ Κτηνίατρο;", answer: "Μπορείτε να αναζητήσετε με βάση την περιοχή, το όνομα ή την ειδικότητα." },
    { question: "Πώς δηλώνω ότι χάθηκε το κατοικίδιο μου;", answer: "Μέσα από το προφίλ του κατοικιδίου επιλέγετε 'Δήλωση Απώλειας'." },
    { question: "Πώς δηλώνω ότι βρέθηκε το κατοικίδιο μου;", answer: "Αν βρήκατε ένα ζώο, μπορείτε να καταχωρήσετε τον αριθμό microchip στην αναζήτηση." },
  ];

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb
        paths={[
          { name: "Ιδιοκτήτης", url: null }
        ]}
      />

      {/* --- HERO SECTION --- */}
      {/* Χρήση των 'landing-' κλάσεων */}
      <div className="landing-hero-container">
        <div className="landing-hero-image" style={{ backgroundImage: `url(${ownerHeroImage})` }}></div>
        <div className="landing-hero-content">
          {/* Τίτλος */}
          <h1 className="hero-title">
            <span className="text-green">Τα πάντα για το κατοικίδιο σου,</span>
            <br />
            <span className="text-dark">σε ένα σημείο</span>
          </h1>

          {/* Υπότιτλος & CTA */}
          <div className="hero-cta-group">
            <p className="cta-subtitle">
              Γίνε σήμερα μέλος του <span className="text-green-bold">pethealth!</span>
            </p>
            <Link
              to="/register-owner"
              state={{
                breadcrumbTrail: [
                  { name: "Ιδιοκτήτης", url: "/owner" }
                ]
              }}>
              <button className="landing-signup-btn">Εγγραφή</button>
            </Link>
            <div className="login-prompt">
              Έχεις ήδη λογαριασμό;
              <Link
                to="/login"
                className="login-link"
                state={{
                  breadcrumbTrail: [
                    { name: "Ιδιοκτήτης", url: "/owner" }
                  ]
                }}
              >Συνδέσου</Link>
            </div>
          </div>
        </div>
      </div>

      <main className="main-content landing-page-content" style={{ marginTop: '-2rem' }}>

        {/* Cards */}
        <div className="features-section">
          <div className="features-container">
            {ownerFeatures.map((feature) => (
              <Link key={feature.id} to={feature.link} className="feature-card">
                <div className="feature-icon-wrapper">
                  <img src={feature.icon} alt="feature icon" />
                </div>
                <div className="feature-content">
                  <h3>
                    {feature.titlePart1}
                    <span className="text-green">{feature.titleHighlight}</span>
                    {feature.titlePart2}
                  </h3>
                  <ul className="landing-feature-bullets">
                    {feature.points.map((point, index) => (
                      <li key={index}>
                        <span className="bullet-star">★</span> {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* --- FAQ SECTION --- */}
        <div className="faq-section">
          <div className="section-header-row">
            <h2>Συχνές Ερωτήσεις</h2>
            <div className="green-line-divider"></div>
          </div>

          <div className="faq-list">
            {ownerFaqs.map((faq, index) => {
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

      </main>
      <Footer />
    </div>
  );
};

export default OwnerPage;