import React from 'react';
import { useAuth } from '../AuthContext'; // Αν έχεις AuthContext
import OwnerPage from '../../pages/OwnerPage';         // Η Landing page του Ιδιοκτήτη
import OwnerHomePage from '../../pages/owner/OwnerHomePage'; // Το Dashboard του Ιδιοκτήτη

const OwnerMain = () => {
    const { user } = useAuth();

    // Αν δεν υπάρχει χρήστης -> Δείξε την Landing Page του Ιδιοκτήτη
    if (!user) {
        return <OwnerPage />;
    }

    // Αν υπάρχει χρήστης και είναι 'owner' -> Δείξε το Dashboard
    if (user.role === 'owner') {
        return <OwnerHomePage />;
    }

    // Fallback: Αν είναι συνδεδεμένος ως 'vet' αλλά προσπαθεί να μπει στο /owner,
    // μπορείς να τον στείλεις στο /vet ή να δείξεις πάλι το Landing.
    // Εδώ δείχνουμε το Landing του Ιδιοκτήτη για ασφάλεια.
    return <OwnerPage />;
};

export default OwnerMain;