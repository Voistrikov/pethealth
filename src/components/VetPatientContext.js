import React, { createContext, useState, useContext, useEffect } from 'react';
// ΠΡΟΣΟΧΗ: Βεβαιώσου ότι το path είναι σωστό για το project σου
import { useAuth } from './AuthContext'; 

const VetPatientContext = createContext();

export const VetPatientProvider = ({ children }) => {
  
  const { user } = useAuth();

  // Αρχικοποίηση από Session Storage
  const [searchResult, setSearchResult] = useState(() => {
    const saved = sessionStorage.getItem('vet_search_result');
    return saved ? JSON.parse(saved) : null;
  });

  const [selectedPet, setSelectedPet] = useState(() => {
    const saved = sessionStorage.getItem('vet_selected_pet');
    return saved ? JSON.parse(saved) : null;
  });

  // Αποθήκευση στο Session Storage όταν αλλάζουν τα δεδομένα
  useEffect(() => {
    if (searchResult) {
      sessionStorage.setItem('vet_search_result', JSON.stringify(searchResult));
    } else {
      sessionStorage.removeItem('vet_search_result');
    }
  }, [searchResult]);

  useEffect(() => {
    if (selectedPet) {
      sessionStorage.setItem('vet_selected_pet', JSON.stringify(selectedPet));
    } else {
      sessionStorage.removeItem('vet_selected_pet');
    }
  }, [selectedPet]);

  const clearSearch = () => {
    setSearchResult(null);
    setSelectedPet(null);
  };

  // Αυτόματος καθαρισμός στο Logout
  // Μόλις το `user` γίνει null (από το AuthContext), τρέχει αυτός ο κώδικας
  useEffect(() => {
    if (!user) {
      clearSearch();
      // Το sessionStorage θα καθαρίσει αυτόματα λόγω των παραπάνω useEffects
    }
  }, [user]);

  return (
    <VetPatientContext.Provider value={{
      searchResult,
      setSearchResult,
      selectedPet,
      setSelectedPet,
      clearSearch
    }}>
      {children}
    </VetPatientContext.Provider>
  );
};

export const useVetPatient = () => useContext(VetPatientContext);