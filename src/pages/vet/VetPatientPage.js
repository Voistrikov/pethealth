import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar';
import PetInfoCard from '../../components/PetInfoCard';
import OwnerInfoCard from '../../components/OwnerInfoCard';
import VetPatientSearch from '../../components/vet/VetPatientSearch';
import PetSelector from '../../components/PetSelector';
import '../../styles/SubPages.css';

import vetHeroIllustration from '../../assets/vet_hero_small.png';

// 1. Import το Context Hook
import { useVetPatient } from '../../components/VetPatientContext';

const VetPatientPage = () => {
  // 2. Αντί για useState, παίρνουμε τις τιμές και τις συναρτήσεις από το Context
  const {
    searchResult,
    setSearchResult,
    selectedPet,
    setSelectedPet,
    clearSearch
  } = useVetPatient();

  const [searchInputs, setSearchInputs] = useState({ microchip: '', afm: '' });
  const [error, setError] = useState('');

  const handleSearch = async (type) => { // Πρόσθεσε το async
    setError('');
    setSelectedPet(null);
    setSearchResult(null);

    try {
      // 1. Ζητάμε ΟΛΟΥΣ τους χρήστες από τον server
      const response = await fetch('http://localhost:5000/users');
      const users = await response.json();

      let foundOwner = null;
      let foundPets = [];
      let specificPet = null;

      if (type === 'microchip') {
        if (!searchInputs.microchip) return;
        foundOwner = users.find(u =>
          u.role === 'owner' &&
          u.owner_details.pets.some(p => p.microchip === searchInputs.microchip)
        );
        if (foundOwner) {
          foundPets = foundOwner.owner_details.pets;
          specificPet = foundPets.find(p => p.microchip === searchInputs.microchip);
        }
      } else if (type === 'afm') {
        if (!searchInputs.afm) return;
        foundOwner = users.find(u =>
          u.role === 'owner' && u.afm === searchInputs.afm
        );
        if (foundOwner) {
          foundPets = foundOwner.owner_details.pets;
        }
      }

      if (foundOwner) {
        setSearchResult({ owner: foundOwner, pets: foundPets });

        if (specificPet) {
          setSelectedPet(specificPet);
        } else if (foundPets.length === 1) {
          setSelectedPet(foundPets[0]);
        }
      } else {
        setError('Δεν βρέθηκε κατοικίδιο ή ιδιοκτήτης με αυτά τα στοιχεία.');
      }

    } catch (err) {
      console.error(err);
      setError('Σφάλμα σύνδεσης με τον server (βεβαιώσου ότι τρέχει το json-server).');
    }
  };

  const resetSearch = () => {
    // 4. Καθαρισμός μέσω Context
    clearSearch();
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

      <div className="page-container" style={{backgroundColor: '#f8f9fa'}}>
        {/* Τώρα το VetNavbar θα "θυμάται" ότι βρέθηκε ασθενής ακόμα κι αν αλλάξουμε σελίδα */}
        <VetNavbar isPatientFound={!!selectedPet} />

        <div className="main-area">
          <h1 className="page-title">ο Ασθενής μου</h1>
          {/* <div className="hero-image-area">
            <img src={vetHeroIllustration} style={{position: 'absolute', zIndex: '0', top: '130px', right: '30px'}} alt="Vet Team" />
          </div> */}
          {!searchResult && (
            <button className="new-pet-btn" onClick={() => alert('Πλοήγηση σε φόρμα...')}>
              <Plus />
              Νέο Κατοικίδιο
            </button>
          )}

          {error && <div className="error-message">{error}</div>}

          {!searchResult ? (
            <VetPatientSearch
              inputs={searchInputs}
              onInputChange={handleInputChange}
              onSearch={handleSearch}
            />
          ) : (
            <div className="results-view-container">
              <div className="action-bar">
                <button className="new-search-btn" onClick={resetSearch}>
                  <Search />
                  Νέα Αναζήτηση
                </button>
              </div>

              <div className="results-grid">
                {selectedPet ? (
                  <PetInfoCard
                    pet={selectedPet}
                    onBack={
                      searchResult.pets.length > 1
                        ? () => setSelectedPet(null)
                        : null
                    }
                  />
                ) : (
                  <PetSelector
                    pets={searchResult.pets}
                    onSelect={(pet) => setSelectedPet(pet)}
                  />
                )}

                <OwnerInfoCard owner={searchResult.owner} />

                {selectedPet && (
                  <button className="adoption-btn" onClick={() => alert('Λειτουργία μεταβίβασης...')}>
                    Μεταβίβαση Υιοθεσίας
                  </button>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetPatientPage;