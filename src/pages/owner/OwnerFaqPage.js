import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react'; // Import Search icon
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import faqData from '../../data/faq.json';
import '../../styles/SubPages.css';

const OwnerFaqPage = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState(''); // State για την αναζήτηση

  // Ανάκτηση και Φιλτράρισμα
  const allQuestions = faqData.owner || [];
  
  const filteredQuestions = allQuestions.filter(item => 
    item.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="landing-container dashboard-bg" style={{backgroundColor: '#f8f9fa'}}>
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Συχνές Ερωτήσεις", url: null }]} />
      
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        
        <main className="dashboard-main" style={{ padding: '30px 40px', marginTop: '-10px', marginLeft: '250px', maxWidth: '1000px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', marginBottom: '20px', fontFamily: 'Segoe UI' }}>
            Συχνές Ερωτήσεις
          </h1>

          {/* --- Search Bar --- */}
          <div style={styles.searchContainer}>
            <Search size={20} color="#888" style={styles.searchIcon} />
            <input 
              type="text"
              placeholder="Αναζήτηση ερώτησης..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map((item, index) => (
                <div key={index} style={styles.faqItem}>
                  <button 
                    onClick={() => toggleFaq(index)}
                    style={styles.questionBtn}
                  >
                    <span style={{ fontWeight: '600', fontSize: '1.05rem', color: '#333', textAlign: 'left' }}>
                      {item.q}
                    </span>
                    {openIndex === index ? <ChevronUp size={20} color="#555" /> : <ChevronDown size={20} color="#555" />}
                  </button>
                  
                  {openIndex === index && (
                    <div style={styles.answerBox}>
                      <p style={{ margin: 0, color: '#555', lineHeight: '1.6' }}>{item.a}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p style={{ color: '#666', fontStyle: 'italic' }}>Δεν βρέθηκαν αποτελέσματα για "{searchTerm}"</p>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
  // Styles Αναζήτησης
  searchContainer: {
    position: 'relative',
    marginBottom: '30px',
    maxWidth: '500px',
  },
  searchIcon: {
    position: 'absolute',
    left: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  searchInput: {
    width: '100%',
    padding: '12px 12px 12px 45px', // padding left για το εικονίδιο
    borderRadius: '30px',
    border: '1px solid #ddd',
    fontSize: '1rem',
    outline: 'none',
    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
    transition: 'border-color 0.2s',
  },
  
  // Styles FAQ (ίδια)
  faqItem: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#fff',
    boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
  },
  questionBtn: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    backgroundColor: '#FAF5EF',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  answerBox: {
    padding: '20px',
    backgroundColor: '#ffffff',
    borderTop: '1px solid #eee'
  }
};

export default OwnerFaqPage;