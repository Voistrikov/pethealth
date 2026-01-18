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

  // Life Event States
  const [transferMode, setTransferMode] = useState(false);
  const [transferAfm, setTransferAfm] = useState('');

  // Deceased Wizard State
  const [isDeceasedWizardOpen, setIsDeceasedWizardOpen] = useState(false);
  const [deceasedStep, setDeceasedStep] = useState(1);
  const [deceasedData, setDeceasedData] = useState({ cause: '', comments: '' });

  const handleSearch = async (type) => {
    setError('');
    setSelectedPet(null);
    setSearchResult(null);
    setIsAddingPet(false);
    setTransferMode(false);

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
    setTransferMode(false);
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

  const handleTransferSubmit = async () => {
    if (!transferAfm) {
      setError('Παρακαλώ εισάγετε το ΑΦΜ του νέου ιδιοκτήτη.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/users');
      const users = await res.json();
      const targetOwner = users.find(u => u.role === 'owner' && u.afm === transferAfm);

      if (!targetOwner) {
        setError('Δεν βρέθηκε ιδιοκτήτης με αυτό το ΑΦΜ.');
        return;
      }
      if (targetOwner.id === searchResult.owner.id) {
        setError('Δεν μπορείτε να μεταβιβάσετε το ζώο στον ίδιο ιδιοκτήτη.');
        return;
      }

      // Move Pet
      const petToTransfer = { ...selectedPet };
      const oldOwner = { ...searchResult.owner };
      oldOwner.owner_details.pets = oldOwner.owner_details.pets.filter(p => p.pet_id !== petToTransfer.pet_id);

      const newOwner = { ...targetOwner };
      if (!newOwner.owner_details) newOwner.owner_details = {};
      if (!newOwner.owner_details.pets) newOwner.owner_details.pets = [];
      newOwner.owner_details.pets.push(petToTransfer);

      await fetch(`http://localhost:5000/users/${oldOwner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(oldOwner)
      });
      await fetch(`http://localhost:5000/users/${newOwner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOwner)
      });

      setTransferMode(false);
      setTransferAfm('');
      setSuccessMsg(`Επιτυχής μεταβίβαση στον/ην ${newOwner.first_name} ${newOwner.last_name}!`);

      setSearchResult(prev => ({ ...prev, owner: oldOwner, pets: oldOwner.owner_details.pets }));
      setSelectedPet(null);
      setTimeout(() => setSuccessMsg(''), 4000);

    } catch (err) {
      console.error(err);
      setError('Σφάλμα κατά τη μεταβίβαση.');
    }
  };

  const handleDeceasedSubmit = async () => {
    try {
      // DELETE PET FROM OWNER
      const updatedOwner = { ...searchResult.owner };
      updatedOwner.owner_details.pets = updatedOwner.owner_details.pets.filter(p => p.pet_id !== selectedPet.pet_id);

      await fetch(`http://localhost:5000/users/${updatedOwner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedOwner)
      });

      // DELETE FROM /pets IF MISSING or FOUND RECORD EXISTS (Cleanup)
      // Try to delete by ID just in case it exists in public records
      try {
        await fetch(`http://localhost:5000/pets/${selectedPet.pet_id}`, { method: 'DELETE' });
      } catch (e) { console.log('Pet not in public list', e); }

      setIsDeceasedWizardOpen(false);
      setDeceasedStep(1);
      setDeceasedData({ cause: '', comments: '' });

      setSuccessMsg('Η δήλωση θανάτου ολοκληρώθηκε. Το ζώο αφαιρέθηκε από το μητρώο.');
      setSelectedPet(null);
      setSearchResult(prev => ({ ...prev, owner: updatedOwner, pets: updatedOwner.owner_details.pets }));
      setTimeout(() => setSuccessMsg(''), 4000);

    } catch (err) {
      console.error(err);
      setError('Σφάλμα κατά τη διαδικασία.');
    }
  };

  const handleStatusUpdate = async (newStatus, label) => {
    const updatedPet = { ...selectedPet, status: newStatus };

    const updatedOwner = { ...searchResult.owner };
    updatedOwner.owner_details.pets = updatedOwner.owner_details.pets.map(p =>
      p.pet_id === selectedPet.pet_id ? updatedPet : p
    );

    try {
      // 1. Update Owner Record
      await fetch(`http://localhost:5000/users/${updatedOwner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedOwner)
      });

      // 2. Sync with Missing Pets (/pets)
      if (newStatus === 'missing') {
        // Create Missing Pet Record
        const missingPetData = {
          ...updatedPet,
          id: updatedPet.pet_id, // Use same ID or compatible logic
          ownerPhone: updatedOwner.phone,
          date: new Date().toISOString().split('T')[0],
          location: updatedOwner.address || 'Άγνωστη',
          lat: 37.98, // Default coords if not available
          lng: 23.72
        };
        await fetch('http://localhost:5000/pets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(missingPetData)
        });
      } else if (newStatus === 'ok' && selectedPet.status === 'missing') {
        // Remove from Missing Pets (if it was missing)
        // We need to find the ID in /pets. Usually it matches pet_id.
        // But MissingPetsPage uses Date.now() for new reports.
        // Here we try to delete by ID.
        try {
          await fetch(`http://localhost:5000/pets/${updatedPet.pet_id}`, { method: 'DELETE' });
        } catch (e) { console.log('Pet might not exist in /pets', e); }
      }

      setSuccessMsg(`Η κατάσταση ενημερώθηκε: ${label}`);
      setSelectedPet(updatedPet);
      setSearchResult(prev => ({ ...prev, owner: updatedOwner, pets: updatedOwner.owner_details.pets }));
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Αποτυχία ενημέρωσης κατάστασης.');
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

          {/* DECEASED WIZARD MODAL */}
          {isDeceasedWizardOpen && (
            <div style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
            }}>
              <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                <h2 style={{ color: '#7f8c8d', borderBottom: '2px solid #eee', paddingBottom: '10px', marginTop: 0 }}>
                  Δήλωση Θανάτου
                </h2>

                {deceasedStep === 1 && (
                  <div>
                    <p style={{ color: '#c0392b', fontWeight: 'bold' }}><Search size={16} style={{ verticalAlign: 'middle' }} /> Προσοχή: Η ενέργεια είναι μη αναστρέψιμη.</p>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Αιτία Θανάτου / Σχόλια</label>
                    <textarea
                      rows="4"
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                      placeholder="Π.χ. Γηρατειά, Ασθένεια..."
                      value={deceasedData.cause}
                      onChange={(e) => setDeceasedData({ ...deceasedData, cause: e.target.value })}
                    />
                  </div>
                )}

                {deceasedStep === 2 && (
                  <div>
                    <h3 style={{ fontSize: '1.1rem', color: '#2c3e50' }}>Επισκόπηση</h3>
                    <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                      <p><strong>Όνομα:</strong> {selectedPet.name}</p>
                      <p><strong>Microchip:</strong> {selectedPet.microchip}</p>
                      <p><strong>Αιτιολογία:</strong> {deceasedData.cause || '-'}</p>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#666' }}>
                      Πατώντας "Οριστική Διαγραφή", το ζώο θα αφαιρεθεί μόνιμα από τη βάση δεδομένων και το μητρώο του ιδιοκτήτη.
                    </p>
                  </div>
                )}

                <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'space-between' }}>
                  <button
                    onClick={() => { setIsDeceasedWizardOpen(false); setDeceasedStep(1); }}
                    style={{ padding: '10px 20px', background: '#ecf0f1', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#333' }}
                  >
                    Ακύρωση
                  </button>

                  {deceasedStep === 1 ? (
                    <button
                      onClick={() => setDeceasedStep(2)}
                      style={{ padding: '10px 20px', background: '#95a5a6', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white' }}
                    >
                      Επόμενο
                    </button>
                  ) : (
                    <button
                      onClick={handleDeceasedSubmit}
                      style={{ padding: '10px 20px', background: '#c0392b', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white', fontWeight: 'bold' }}
                    >
                      Οριστική Διαγραφή
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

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

                    {selectedPet && (
                      <div style={{ gridColumn: '1 / -1', marginTop: '20px', padding: '15px', background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ fontSize: '1rem', color: '#2c3e50', marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                          Συμβάντα Ζωής & Ενέργειες
                        </h3>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                          {/* TRANSFER ACTION */}
                          {!transferMode ? (
                            <button
                              onClick={() => setTransferMode(true)}
                              style={{ padding: '8px 16px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Μεταβίβαση / Υιοθεσία
                            </button>
                          ) : (
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: '#f8f9fa', padding: '10px', borderRadius: '4px', flex: 1 }}>
                              <input
                                type="text"
                                placeholder="ΑΦΜ Νέου Ιδιοκτήτη"
                                value={transferAfm}
                                onChange={(e) => setTransferAfm(e.target.value)}
                                style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
                              />
                              <button onClick={handleTransferSubmit} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>OK</button>
                              <button onClick={() => setTransferMode(false)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>X</button>
                            </div>
                          )}

                          {/* STATUS ACTIONS */}
                          {selectedPet.status !== 'missing' ? (
                            <button
                              onClick={() => handleStatusUpdate('missing', 'Δήλωση Απώλειας')}
                              style={{ padding: '8px 16px', background: '#e67e22', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Δήλωση Απώλειας
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusUpdate('ok', 'Εύρεση (Επιστροφή)')}
                              style={{ padding: '8px 16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Δήλωση Εύρεσης
                            </button>
                          )}

                          {/* Foster removed as requested */}

                          <button
                            onClick={() => setIsDeceasedWizardOpen(true)}
                            style={{ padding: '8px 16px', background: '#7f8c8d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                          >
                            Δήλωση Θανάτου
                          </button>
                        </div>
                      </div>
                    )}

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