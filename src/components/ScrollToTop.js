import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  // Παίρνουμε το τρέχον path (π.χ. /vet, /owner)
  const { pathname } = useLocation();

  useEffect(() => {
    // Κάθε φορά που αλλάζει το pathname, κάνε scroll στο (0, 0)
    window.scrollTo(0, 0);
  }, [pathname]);

  return null; // Αυτό το component δεν ζωγραφίζει τίποτα
};

export default ScrollToTop;