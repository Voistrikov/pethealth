// Παράδειγμα αν έχεις φτιάξει AuthContext
import { useAuth } from '../AuthContext';
import VetPage from '../../pages/VetPage';
import VetHomePage from '../../pages/vet/VetHomePage';

const VetMain = () => {
  const { user } = useAuth();

  // Αν δεν υπάρχει χρήστης -> Landing Page
  if (!user) {
    return <VetPage />;
  }

  // Αν υπάρχει χρήστης, ελέγχουμε τον ρόλο του (προαιρετικά, αλλά προτείνεται)
  // Υποθέτουμε ότι το user object έχει πεδίο role: 'vet' ή 'owner'
  if (user.role === 'vet') {
    return <VetHomePage />;
  }

  // Αν είναι συνδεδεμένος αλλά ΔΕΝ είναι κτηνίατρος (π.χ. είναι Owner που πάτησε λάθος link),
  // μπορείς να τον στείλεις αλλού ή να δείξεις πάλι το Landing.
  // Για τώρα, ας πούμε ότι βλέπει το Landing ή ένα μήνυμα "Δεν έχετε πρόσβαση".
  return <VetPage />;
};

export default VetMain;