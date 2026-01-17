import React, { useState } from 'react';
// import { useAuth } from ... (το AuthContext σου)
// import { formatOwnerName } from ... (η συνάρτηση από το Βήμα 1)

const NameDisplaySettings = ({ user }) => {
    // Παίρνουμε την αποθηκευμένη τιμή ή 'full' ως default
    const [selectedType, setSelectedType] = useState(user.nameDisplayType || 'full');

    const handleSavePreference = async (newType) => {
        setSelectedType(newType);
        
        // Εδώ στέλνουμε την αλλαγή στον server (json-server)
        try {
            await fetch(`http://localhost:5000/users/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nameDisplayType: newType })
            });
            console.log("Η προτίμηση αποθηκεύτηκε:", newType);
            // Εδώ ίσως χρειαστεί να κάνεις updateUser στο AuthContext για να φανεί άμεσα
        } catch (error) {
            console.error("Σφάλμα αποθήκευσης:", error);
        }
    };

    const options = [
        { value: 'full', label: formatOwnerName(user, 'full') }, // Κωνσταντίνος Αυγουλόπουλος
        { value: 'initial_surname', label: formatOwnerName(user, 'initial_surname') }, // Κ. Αυγουλόπουλος
        { value: 'name_initial', label: formatOwnerName(user, 'name_initial') }, // Κωνσταντίνος Α.
        { value: 'initials', label: formatOwnerName(user, 'initials') } // Κ. Α.
    ];

    return (
        <div style={styles.container}>
            <h3 style={styles.title}>Τρόπος Εμφάνισης Ονόματος</h3>
            <div style={styles.optionsList}>
                {options.map((opt) => (
                    <label key={opt.value} style={styles.optionLabel}>
                        <input
                            type="radio"
                            name="nameDisplay"
                            value={opt.value}
                            checked={selectedType === opt.value}
                            onChange={() => handleSavePreference(opt.value)}
                            style={styles.radio}
                        />
                        <span style={styles.text}>{opt.label}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' },
    title: { fontSize: '1.1rem', fontWeight: '700', color: '#4a5568', marginBottom: '15px' },
    optionsList: { display: 'flex', flexDirection: 'column', gap: '10px' },
    optionLabel: { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' },
    radio: { cursor: 'pointer', transform: 'scale(1.2)' },
    text: { fontSize: '1rem', color: '#2d3748' }
};

export default NameDisplaySettings;