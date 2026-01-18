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
import AddPetWizard from '../../components/vet/AddPetWizard';
import '../../styles/SubPages.css';

import { useVetPatient } from '../../components/VetPatientContext';

const VetPatientPage = () => {
  const {
    searchResult,
    setSearchResult,
    selectedPet,
    setSelectedPet,
    clearSearch
  } = useVetPatient();

  const [searchInputs, setSearchInputs] = useState({ microchip: '', afm: '' });
  const [error, setError] = useState('');
  const [isAddingPet, setIsAddingPet] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSearch = async (type) => {
    setError('');
    setSelectedPet(null);
    setSearchResult(null);
    setIsAddingPet(false);

    try {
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
    clearSearch();
    setSearchInputs({ microchip: '', afm: '' });
    setIsAddingPet(false);
  };

  const handleInputChange = (e) => {
    setSearchInputs({ ...searchInputs, [e.target.name]: e.target.value });
  };

  const handlePetAdded = async (newPetData) => {
    const newPet = {
      ...newPetData,
      pet_id: `pet_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      owner_id: searchResult.owner.id,
      medical_history: [],
      vaccinations: []
    };

    const updatedOwner = { ...searchResult.owner };
    if (!updatedOwner.owner_details) updatedOwner.owner_details = {};
    if (!updatedOwner.owner_details.pets) updatedOwner.owner_details.pets = [];

    updatedOwner.owner_details.pets.push(newPet);

    try {
      await fetch(`http://localhost:5000/users/${updatedOwner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedOwner)
      });

      setIsAddingPet(false);
      setSuccessMsg('Το κατοικίδιο προστέθηκε επιτυχώς!');

      setSearchResult(prev => ({ ...prev, owner: updatedOwner, pets: updatedOwner.owner_details.pets }));
      setSelectedPet(newPet);

      setTimeout(() => setSuccessMsg(''), 3000);

    } catch (err) {
      console.error("Failed to add pet", err);
      setError('Αποτυχία προσθήκης κατοικιδίου');
    }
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

      <div className="page-container" style={{ backgroundColor: '#f8f9fa' }}>
        <VetNavbar isPatientFound={!!selectedPet} />

        <div className="main-area">
          <h1 className="page-title">ο Ασθενής μου</h1>

          {!searchResult && !isAddingPet && (
            <button className="new-pet-btn" onClick={() => alert('Παρακαλώ αναζητήστε πρώτα ιδιοκτήτη.')}>
              <Plus />
              Νέο Κατοικίδιο
            </button>
          )}

          {error && <div className="error-message">{error}</div>}
          {successMsg && <div className="success-message" style={{ padding: '10px', background: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '10px' }}>{successMsg}</div>}

          {!searchResult ? (
            <VetPatientSearch
              inputs={searchInputs}
              onInputChange={handleInputChange}
              onSearch={handleSearch}
            />
          ) : (
            <div className="results-view-container">
              {isAddingPet ? (
                <AddPetWizard
                  owner={searchResult.owner}
                  onCancel={() => setIsAddingPet(false)}
                  onComplete={handlePetAdded}
                />
              ) : (
                <>
                  <div className="action-bar" style={{ justifyContent: 'space-between' }}>
                    <button className="new-search-btn" onClick={resetSearch}>
                      <Search />
                      Νέα Αναζήτηση
                    </button>
                    <button className="new-pet-btn" onClick={() => setIsAddingPet(true)} style={{ backgroundColor: '#27ae60' }}>
                      <Plus size={16} /> Προσθήκη Ζώου
                    </button>
                  </div>

                  <div className="results-grid">
                    {selectedPet ? (
                      <PetInfoCard
                        pet={selectedPet}
                        onBack={
                          searchResult.pets.length > 0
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
                  </div>
                </>
              )}
            </div>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetPatientPage;