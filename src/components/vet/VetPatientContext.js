import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from '../AuthContext';

const VetPatientContext = createContext();

export const VetPatientProvider = ({ children }) => {
  const { user } = useAuth();
  const [searchResult, setSearchResult] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);

  const clearSearch = () => {
    setSearchResult(null);
    setSelectedPet(null);
  };

  // --- ΝΕΟ: Συνάρτηση που "διορθώνει" το pet αν του λείπουν πεδία ---
  const sanitizePet = (pet) => {
    if (!pet) return null;
    const cleanPet = JSON.parse(JSON.stringify(pet)); // Deep copy

    // 1. Αν δεν υπάρχει καθόλου φάκελος, φτιάξε έναν άδειο
    if (!cleanPet.medical_history) {
        cleanPet.medical_history = {};
    }

    // 2. Αν λείπουν οι πίνακες, φτιάξε άδειους []
    if (!Array.isArray(cleanPet.medical_history.vaccines)) cleanPet.medical_history.vaccines = [];
    if (!Array.isArray(cleanPet.medical_history.exams)) cleanPet.medical_history.exams = [];
    if (!Array.isArray(cleanPet.medical_history.surgeries)) cleanPet.medical_history.surgeries = [];

    return cleanPet;
  };

  // Wrapper για το setSelectedPet που καθαρίζει τα δεδομένα πριν τα αποθηκεύσει
  const setSelectedPetSafe = (pet) => {
      const safePet = sanitizePet(pet);
      setSelectedPet(safePet);
  };
  // ------------------------------------------------------------------

  // --- 1. Ενημέρωση Δεδομένων Κατοικιδίου ---
  const updatePetData = async (updatedPet) => {
    if (!searchResult?.owner) return;

    const owner = searchResult.owner;
    const updatedOwner = JSON.parse(JSON.stringify(owner));
    
    const petIndex = updatedOwner.owner_details.pets.findIndex(p => p.pet_id === updatedPet.pet_id);
    if (petIndex !== -1) {
      updatedOwner.owner_details.pets[petIndex] = updatedPet;
    }

    try {
      const response = await fetch(`http://localhost:5000/users/${owner.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_details: updatedOwner.owner_details })
      });

      if (response.ok) {
        const savedOwner = await response.json();
        setSearchResult(prev => ({ ...prev, owner: savedOwner }));
        // Χρησιμοποιούμε την ασφαλή μέθοδο και εδώ
        setSelectedPetSafe(updatedPet); 
      }
    } catch (error) {
      console.error("Failed to update pet:", error);
      alert("Σφάλμα επικοινωνίας με τον server.");
    }
  };

  // --- 2. Ενημέρωση Δεδομένων Ιδιοκτήτη ---
  const updateOwnerData = async (newOwnerDetails) => {
    if (!searchResult?.owner) return;
    const owner = searchResult.owner;
    
    try {
        const response = await fetch(`http://localhost:5000/users/${owner.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newOwnerDetails)
        });
  
        if (response.ok) {
          const savedOwner = await response.json();
          setSearchResult(prev => ({ ...prev, owner: savedOwner }));
        }
      } catch (error) {
        console.error("Failed to update owner:", error);
      }
  };

  // --- 3. Προσθήκη Εγγραφής ---
  const addNewMedicalEntry = (category, newEntry) => {
    if (!selectedPet) return;
    
    // Εδώ χρησιμοποιούμε το sanitizePet για να είμαστε σίγουροι ότι υπάρχουν οι πίνακες
    const updatedPet = sanitizePet(selectedPet);
    
    // Τώρα είναι ασφαλές να κάνουμε push
    updatedPet.medical_history[category].push(newEntry);
    
    updatePetData(updatedPet);
  };

  useEffect(() => {
    if (!user) clearSearch();
  }, [user]);

  return (
    <VetPatientContext.Provider value={{
      searchResult,
      setSearchResult,
      selectedPet,
      setSelectedPet: setSelectedPetSafe, // Περνάμε την ασφαλή έκδοση προς τα έξω
      clearSearch,
      addNewMedicalEntry,
      updatePetData,
      updateOwnerData
    }}>
      {children}
    </VetPatientContext.Provider>
  );
};

export const useVetPatient = () => useContext(VetPatientContext);