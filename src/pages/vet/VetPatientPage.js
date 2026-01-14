import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/VetNavbar';
import PetInfoCard from '../../components/PetInfoCard';
import OwnerInfoCard from '../../components/OwnerInfoCard';
import usersData from '../../data/users.json';
import '../../styles/VetPatientPage.css';

const VetPatientPage = () => {
  const [searchInputs, setSearchInputs] = useState({ microchip: '', afm: '' });
  const [searchResult, setSearchResult] = useState(null);
  const [error, setError] = useState('');

  // Search Logic
  const handleSearch = (type) => {
    setError('');
    const users = usersData.users || [];
    let foundOwner = null;
    let foundPet = null;

    if (type === 'microchip') {
      if (!searchInputs.microchip) return;
      foundOwner = users.find(u =>
        u.role === 'owner' &&
        u.owner_details.pets.some(p => p.microchip === searchInputs.microchip)
      );
      if (foundOwner) {
        foundPet = foundOwner.owner_details.pets.find(p => p.microchip === searchInputs.microchip);
      }
    } else if (type === 'afm') {
      if (!searchInputs.afm) return;
      foundOwner = users.find(u =>
        u.role === 'owner' && u.owner_details.afm === searchInputs.afm
      );
      if (foundOwner && foundOwner.owner_details.pets.length > 0) {
        foundPet = foundOwner.owner_details.pets[0];
      }
    }

    if (foundOwner && foundPet) {
      setSearchResult({ owner: foundOwner, pet: foundPet });
    } else {
      setError('Δεν βρέθηκε κατοικίδιο ή ιδιοκτήτης με αυτά τα στοιχεία.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const resetSearch = () => {
    setSearchResult(null);
    setSearchInputs({ microchip: '', afm: '' });
  };

  const handleInputChange = (e) => {
    setSearchInputs({ ...searchInputs, [e.target.name]: e.target.value });
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb
        paths={[
          { name: "Κτηνίατρος", url: "/vet" },
          { name: "ο Ασθενής μου", url: null }
        ]}
      />

      <div className="page-container">
        {/* Περνάμε το prop για να ενεργοποιηθούν τα tabs αν βρεθεί ασθενής */}
        <VetNavbar isPatientFound={!!searchResult} />

        <div className="main-area">
          <h1 className="page-title">ο Ασθενής μου</h1>

          {/* Χρήση κλάσης αντί για inline style */}
          {error && <div className="error-message">{error}</div>}

          {!searchResult ? (
            /* --- SEARCH STATE --- */
            <div className="search-view-container">
              <div className="search-panel">
                
                {/* Χρήση κλάσεων για το Header της αναζήτησης */}
                <div className="search-header">
                  <div className="search-icon-wrapper">
                    <Search size={24} color="#329576" />
                  </div>
                  <h2 className="search-header-title">Αναζήτηση Κατοικιδίου</h2>
                </div>

                <p className="search-title">Αναζήτηση με Microchip Κατοικιδίου</p>
                <div className="search-input-wrapper">
                  <input
                    type="text"
                    name="microchip"
                    className="search-input"
                    placeholder="Microchip"
                    value={searchInputs.microchip}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch('microchip')}
                  />
                  <button className="search-icon-btn" onClick={() => handleSearch('microchip')}>
                    <Search size={20} />
                  </button>
                </div>

                <div className="search-divider">ή</div>

                <p className="search-title">Αναζήτηση με ΑΦΜ Ιδιοκτήτη</p>
                <div className="search-input-wrapper">
                  <input
                    type="text"
                    name="afm"
                    className="search-input"
                    placeholder="ΑΦΜ"
                    value={searchInputs.afm}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch('afm')}
                  />
                  <button className="search-icon-btn" onClick={() => handleSearch('afm')}>
                    <Search size={20} />
                  </button>
                </div>
              </div>

              <div className="illustration-panel">
                <img
                  src="/assets/vet-illustration.png"
                  alt="Vet Illustration"
                  className="illustration-img"
                  onError={(e) => { e.target.style.display = 'none' }}
                />
              </div>
            </div>
          ) : (
            /* --- RESULTS STATE --- */
            <div className="results-view-container">
              <div className="action-bar">
                <button className="new-search-btn" onClick={resetSearch}>
                  <Search size={20} />
                  Νέα Αναζήτηση
                </button>
              </div>

              <div className="results-grid">
                <PetInfoCard pet={searchResult.pet} />
                <OwnerInfoCard owner={searchResult.owner} />
                
                {/* Σημείωση: Αν θέλετε αυτό το κουμπί ΜΕΣΑ στην κάρτα ιδιοκτήτη, 
                    πρέπει να μεταφερθεί στο OwnerInfoCard.js. 
                    Εδώ είναι στο Grid ως 3ο στοιχείο. */}
                <button className="adoption-btn" onClick={() => alert('Λειτουργία μεταβίβασης...')}>
                  Μεταβίβαση Υιοθεσίας
                </button>
              </div>
            </div>
          )}

          {!searchResult && (
            <button className="new-pet-btn" onClick={() => alert('Πλοήγηση σε φόρμα...')}>
              <Plus size={20} />
              Νέο Κατοικίδιο
            </button>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetPatientPage;