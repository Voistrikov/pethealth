import React, { useState } from 'react';
import { ChevronUp, ChevronDown, FileText, UserCircle, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
// Αλλαγή στο import του CSS για να είναι ίδιο με του Owner
import '../styles/HomePages.css';

// Import images
import vetHeroImage from '../assets/vet_hero.png';
import healthBooklet from '../assets/health_booklet.png';
import profileIcon from '../assets/profile.png';
import calendar from '../assets/visit.png';

const VetPage = () => {
  const [openFaqs, setOpenFaqs] = useState([]);

  const toggleFaq = (index) => {
    if (openFaqs.includes(index)) {
      setOpenFaqs(openFaqs.filter((i) => i !== index));
    } else {
      setOpenFaqs([...openFaqs, index]);
    }
  };

  const vetFeatures = [
    {
      id: 1,
      icon: healthBooklet,
      titlePart1: "Τα πάντα για τους ",
      titleHighlight: "ασθενείς",
      titlePart2: " σου σε ένα σημείο",
      points: [
        "Δες τον Κτηνιατρικό Φάκελο του ασθενή σου και πρόσθεσε εμβολιασμούς, διαγνωστικές εξετάσεις και επεμβάσεις",
        "Ο ασθενής σου δεν έχει Κτηνιατρικό Φάκελο; Δημιούργησέ του εσύ εύκολα και γρήγορα"
      ],
      link: "vet/my-patient"
    },
    {
      id: 2,
      icon: profileIcon,
      titlePart1: "Δημοσιευμένο επαγγελματικό ",
      titleHighlight: "προφίλ",
      titlePart2: "",
      points: [
        "Από τη στιγμή που εγγράφεσαι στο pethealth αποκτάς δημοσιευμένο προφίλ στη σελίδα μας",
        "Ο καλύτερος τρόπος να σε βρουν οι μελλοντικοί σου πελάτες"
      ],
      link: "/vet/my-profile"
    },
    {
      id: 3,
      icon: calendar,
      titlePart1: "Όλα τα ",
      titleHighlight: "ραντεβού",
      titlePart2: " σου οργανωμένα",
      points: [
        "Κλείσε εύκολα και γρήγορα ραντεβού για τους πελάτες σου",
        "Αποδέξου, ακύρωσε ή επαναπρογραμμάτισε ραντεβού",
        "Πρόβαλε τα στοιχεία του κάθε ραντεβού με ένα κλικ"
      ],
      link: "/vet/my-appointments"
    }
  ];

  const vetFaqs = [
    { question: "Τι μπορώ να κάνω με το pethealth;", answer: "Ως κτηνίατρος, μπορείτε να διαχειρίζεστε τους ασθενείς σας, να τηρείτε ηλεκτρονικούς φακέλους υγείας, να οργανώνετε τα ραντεβού σας και να εκδίδετε πιστοποιητικά ή βεβαιώσεις." },
    { question: "Ποια στοιχεία χρειάζομαι για την εγγραφή μου στο pethealth;", answer: "Χρειάζεστε ονοματεπώνυμο, email, κωδικό, αριθμό άδειας ασκήσεως επαγγέλματος και τα στοιχεία της κλινικής/ιατρείου σας." },
    { question: "Πώς αναζητώ κάποιο κατοικίδιο;", answer: "Μέσω της επιλογής 'Ο Ασθενής μου', μπορείτε να αναζητήσετε κατοικίδιο χρησιμοποιώντας τον αριθμό Microchip ή το όνομα του ιδιοκτήτη." },
    { question: "Ποια στοιχεία εμφανίζονται στο δημοσιευμένο προφίλ μου;", answer: "Στο δημόσιο προφίλ σας εμφανίζονται το όνομά σας, η ειδικότητά σας, η διεύθυνση του ιατρείου, το τηλέφωνο, το email και το ωράριο λειτουργίας." },
    { question: "Ποια στοιχεία καταχωρίζω κατά την εγγραφή μου;", answer: "Κατά την εγγραφή δηλώνετε τα προσωπικά σας στοιχεία, τα στοιχεία επικοινωνίας και την επαγγελματική σας έδρα." },
    { question: "Πώς δημιουργώ έναν Κτηνιατρικό Φάκελο;", answer: "Αφού αναζητήσετε και επιλέξετε έναν ασθενή, μεταβαίνετε στην καρτέλα του και επιλέγετε 'Νέα Εγγραφή' ή 'Δημιουργία Φακέλου' αν δεν υπάρχει." },
    { question: "Πώς μπορώ να προσθέσω έναν εμβολιασμό στον Κτηνιατρικό Φάκελο;", answer: "Μέσα στο προφίλ του ασθενούς, επιλέξτε την κατηγορία 'Εμβόλια', πατήστε 'Προσθήκη', συμπληρώστε την ημερομηνία και το σκεύασμα και αποθηκεύστε." },
    { question: "Πώς κλείνω/αποδέχομαι/ακυρώνω/επαναπρογραμματίζω ένα ραντεβού;", answer: "Μέσω της σελίδας 'Τα Ραντεβού μου' μπορείτε να δείτε τα αιτήματα, να τα αποδεχτείτε ή να τα διαχειριστείτε στο ημερολόγιό σας." },
    { question: "Πώς επεξεργάζομαι το προφίλ μου;", answer: "Πηγαίνετε στο 'Το Προφίλ μου' από το μενού και πατήστε το κουμπί επεξεργασίας για να αλλάξετε τα στοιχεία ή τη φωτογραφία σας." },
    { question: "Πώς κάνω δηλώσεις;", answer: "Για επίσημες δηλώσεις (π.χ. Leishmania), μεταβείτε στην ενότητα 'Φόρμες/Δηλώσεις', επιλέξτε τον τύπο της δήλωσης και συμπληρώστε τα απαραίτητα πεδία." },
  ];

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb
        paths={[
          { name: "Κτηνίατρος", url: null }
        ]}
      />
      {/* --- HERO SECTION --- */}
      {/* Προσαρμογή δομής για να ταιριάζει με το CSS του Owner (ξεχωριστό div για εικόνα) */}
      <div className="landing-hero-container">
        <div className="landing-hero-image" style={{ backgroundImage: `url(${vetHeroImage})` }}></div>
        <div className="landing-hero-content">
          {/* Τίτλος */}
          <h1 className="hero-title">
            <span className="text-green">Τα πάντα για τους ασθενείς σου,</span>
            <br />
            <span className="text-dark">σε ένα σημείο</span>
          </h1>

          {/* Υπότιτλος & CTA */}
          <div className="hero-cta-group">
            <p className="cta-subtitle">
              Γίνε σήμερα μέλος του <span className="text-green-bold">pethealth!</span>
            </p>

            <Link
              to="/register-vet"
              state={{
                breadcrumbTrail: [
                  { name: "Κτηνίατρος", url: "/vet" }
                ]
              }}>
              <button className="landing-signup-btn">Εγγραφή</button>
            </Link>

            <div className="login-prompt">
              Έχεις ήδη λογαριασμό;
              <Link
                to="/login"
                className="login-link" state={{
                  breadcrumbTrail: [
                    { name: "Κτηνίατρος", url: "/vet" }
                  ]
                }}>
                Συνδέσου
              </Link>
            </div>
          </div>
        </div>
      </div>

      <main className="main-content landing-page-content" style={{ marginTop: '-2rem' }}>

        {/* Cards */}
        <div className="features-section">
          <div className="features-container">
            {vetFeatures.map((feature) => (
              <Link key={feature.id} to={feature.link} className="feature-card">
                <div className="feature-icon-wrapper" >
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
            {vetFaqs.map((faq, index) => {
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

export default VetPage;