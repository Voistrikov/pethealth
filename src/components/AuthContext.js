import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate(); 

  // Έλεγχος κατά την εκκίνηση αν υπάρχει αποθηκευμένος χρήστης
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData) => {
    sessionStorage.removeItem('vet_search_result');
    sessionStorage.removeItem('vet_selected_pet');

    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    // Βρίσκουμε τον ρόλο ΠΡΙΝ διαγράψουμε τον χρήστη
    const role = user?.role;
    
    // Καθαρισμός State & LocalStorage
    setUser(null);
    localStorage.removeItem('user');

    sessionStorage.removeItem('vet_search_result');
    sessionStorage.removeItem('vet_selected_pet');

    // Ανακατεύθυνση
    navigate('/'); // Fallback στην κεντρική σελίδα
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);