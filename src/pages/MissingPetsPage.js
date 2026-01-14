import React, { useState } from 'react';
import { Search, MapPin, Calendar, ArrowUpDown } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import '../styles/MissingPetsPage.css';

// Import placeholder images logic (ή χρησιμοποιούμε URLs για demo)
// Εάν έχεις τις εικόνες τοπικά, κάνε import. Εδώ βάζω URLs για να λειτουργεί το demo.

const MissingPetsPage = () => {
  // Mock Data για τα ζωάκια (όπως φαίνονται στην εικόνα)
  const pets = [
    {
      id: 1,
      name: "Κάλτσας",
      location: "Διόνυσος",
      date: "13/11/2025",
      image: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=300&q=80", // Μαύρος σκύλος
      type: "dog"
    },
    {
      id: 2,
      name: "Πριγκίπισσα",
      location: "Κυψέλη",
      date: "10/11/2025",
      image: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=300&q=80", // Pitbull
      type: "dog"
    },
    {
      id: 3,
      name: "Μπουλντόζας",
      location: "Σκρα",
      date: "9/11/2025",
      image: "https://images.unsplash.com/photo-1611003228941-98852ba62227?auto=format&fit=crop&w=300&q=80", // Λουκάνικο
      type: "dog"
    },
    {
      id: 4,
      name: "Βίκτωρ",
      location: "Ηράκλειο",
      date: "7/11/2025",
      image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80", // Άσπρη γάτα
      type: "cat"
    },
    {
      id: 5,
      name: "Ζάζου",
      location: "Βόλος",
      date: "4/11/2025",
      image: null, // Placeholder Dog
      type: "dog"
    },
    {
      id: 6,
      name: "Νάλα",
      location: "Αργυρούπολη",
      date: "3/11/2025",
      image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=300&q=80", // Labrador
      type: "dog"
    },
    {
      id: 7,
      name: "Γάτος",
      location: "Κερασίτσα",
      date: "1/11/2025",
      image: null, // Placeholder Cat
      type: "cat"
    },
    {
      id: 8,
      name: "Γουίλ",
      location: "Βύρωνας",
      date: "1/11/2025",
      image: null, // Placeholder Cat
      type: "cat"
    }
  ];

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb
        paths={[
          { name: "Αγνοούμενα Κατοικίδια", url: null }
        ]}
      />

      <main className="main-content missing-pets-content">
        
        {/* --- SEARCH SECTION --- */}
        <div className="search-section-wrapper">
          
          {/* Αριστερό κουτί: Microchip */}
          <div className="search-box microchip-box">
            <h3>Αναζήτηση με Microchip</h3>
            <div className="input-group">
              <label>Microchip</label>
              <input type="text" className="green-border-input" />
              <span className="helper-text">Το Microchip είναι αριθμός 15 ψηφίων</span>
            </div>
            <button className="search-btn blue-btn">
              <Search size={18} /> Αναζήτηση
            </button>
          </div>

          {/* Δεξί κουτί: Φίλτρα */}
          <div className="search-box filters-box">
            <h3>Αναζήτηση χωρίς Microchip</h3>
            
            <div className="filters-grid">
              {/* Row 1 */}
              <div className="input-group">
                <label>Όνομα</label>
                <input type="text" className="green-border-input" placeholder="Ακριβώς όπως αναγράφεται στο κολάρο" />
              </div>
              <div className="input-group">
                <label>Περιοχή</label>
                <select className="green-border-input">
                  <option value="">Επιλογή περιοχής</option>
                  <option value="athens">Αθήνα</option>
                </select>
              </div>

              {/* Row 2 */}
              <div className="input-group narrow">
                <label>Ηλικία</label>
                <select className="green-border-input">
                  <option value=""></option>
                </select>
              </div>

              <div className="input-group radio-group-container">
                <label>Είδος</label>
                <div className="radio-options">
                  <label className="radio-label"><input type="radio" name="species" /> Σκύλος</label>
                  <label className="radio-label"><input type="radio" name="species" /> Γάτα</label>
                </div>
              </div>

              <div className="input-group radio-group-container">
                <label>Φύλο</label>
                <div className="radio-options">
                  <label className="radio-label"><input type="radio" name="gender" /> Θηλυκό</label>
                  <label className="radio-label"><input type="radio" name="gender" /> Αρσενικό</label>
                </div>
              </div>

              <div className="input-group radio-group-container wide">
                <label>Μέγεθος</label>
                <div className="radio-options column-radios">
                  <label className="radio-label"><input type="radio" name="size" /> Μικρό (&lt; 10 κιλά)</label>
                  <label className="radio-label"><input type="radio" name="size" /> Μεσαίο (10 - 25 κιλά)</label>
                  <label className="radio-label"><input type="radio" name="size" /> Μεγάλο (&gt; 25 κιλά)</label>
                </div>
              </div>
            </div>

            <div className="filter-actions">
               <button className="search-btn blue-btn">
                  <Search size={18} /> Αναζήτηση
               </button>
            </div>
          </div>
        </div>

        {/* --- RESULTS SECTION --- */}
        <div className="results-container">
            
            {/* GRID ΚΑΙ SORTING */}
            <div className="pets-list-area">
                <div className="sort-bar">
                    <button className="sort-btn">
                        <ArrowUpDown size={16} /> Πιο πρόσφατα
                    </button>
                </div>

                <div className="pets-grid-cards">
                    {pets.map(pet => (
                        <div key={pet.id} className="pet-card-item">
                            <div className="pet-img-wrapper">
                                {pet.image ? (
                                    <img src={pet.image} alt={pet.name} />
                                ) : (
                                    <div className={`placeholder-img ${pet.type}`}>
                                        {/* Απλά σχέδια για placeholder */}
                                        <div className="silhouette"></div> 
                                    </div>
                                )}
                            </div>
                            <div className="pet-details">
                                <h4>{pet.name}</h4>
                                <div className="detail-row">
                                    <MapPin size={14} /> <span>{pet.location}</span>
                                </div>
                                <div className="detail-row">
                                    <Calendar size={14} /> <span>{pet.date}</span>
                                </div>
                                <button className="found-btn">Αναφορά Εύρεσης</button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <div className="pagination">
                    <span className="page-number active">1</span>
                    <span className="page-number">2</span>
                    <span className="page-number">3</span>
                    <span className="page-number">4</span>
                    <span className="dots">...</span>
                    <span className="page-number">10</span>
                    <span className="next-arrow">&gt;</span>
                </div>
            </div>

            {/* MAP SECTION (Δεξιά) */}
            <div className="map-sidebar">
                {/* Χρησιμοποιούμε μια εικόνα χάρτη ως background για demo */}
                <div className="map-container">
                    <div className="map-overlay-pins">
                        {/* Fake Pins for visual effect */}
                        <div className="map-pin" style={{top: '40%', left: '30%'}}></div>
                        <div className="map-pin" style={{top: '60%', left: '60%'}}></div>
                        <div className="map-pin" style={{top: '30%', left: '70%'}}></div>
                        
                        {/* Κάρτα πάνω στο χάρτη (όπως στο screenshot δεξιά κάτω) */}
                        <div className="map-floating-card">
                             <div className="placeholder-img cat-small"></div>
                             <div className="floating-info">
                                <strong>Γουίλ</strong>
                                <span><MapPin size={12}/> Βύρωνας</span>
                                <span><Calendar size={12}/> 1/11/2025</span>
                                <button className="mini-green-btn">Αναφορά Εύρεσης</button>
                             </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

      </main>
      <Footer />
    </div>
  );
};

export default MissingPetsPage;