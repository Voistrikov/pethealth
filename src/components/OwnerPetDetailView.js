import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer, Stethoscope, AlertTriangle, ArrowLeft } from 'lucide-react';
import OwnerMedicalFolder from './OwnerMedicalFolder';
import { useAuth } from './AuthContext';

const OwnerPetDetailView = ({ pet, onBack, onUpdate, initialTab }) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    // --- Actions ---
    const handleBookVisit = () => {
        navigate(`/book-appointment/${pet.microchip}`);
    };

    const handleReportMissing = () => {
        // Mapping για το είδος ζώου (αν χρειάζεται για τη φόρμα missing)
        let speciesCode = 'other';
        const s = pet.species?.toLowerCase();
        if (s === 'σκύλος' || s === 'dog') speciesCode = 'dog';
        if (s === 'γάτα' || s === 'cat') speciesCode = 'cat';

        navigate('/missing-pets', {
            state: {
                isReportMode: true,
                petData: { ...pet, species: speciesCode, ownerPhone: user?.phone }
            }
        });
    };

    const handlePrint = () => {
        window.print();
    };

    // --- Save Logic (Μόνο για Όνομα) ---
    const handleSaveInfo = async (updatedPetData) => {
        try {
            // Φτιάχνουμε το full object (κρατώντας τα παλιά πεδία και αλλάζοντας μόνο το όνομα)
            const payload = { ...pet, name: updatedPetData.name };

            // Fetch όλο τον χρήστη για να βρούμε το index και να σώσουμε
            const res = await fetch(`http://localhost:5000/users/${user.id}`);
            const userData = await res.json();
            
            const updatedPets = userData.owner_details.pets.map(p => 
                p.pet_id === pet.pet_id ? payload : p
            );

            // PATCH request
            await fetch(`http://localhost:5000/users/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    owner_details: { ...userData.owner_details, pets: updatedPets }
                })
            });

            // Ενημέρωση του γονέα
            onUpdate(payload);
            alert('Το όνομα ενημερώθηκε!');

        } catch (error) {
            console.error(error);
            alert('Σφάλμα αποθήκευσης.');
        }
    };

    return (
        <div className="pet-detail-view" style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', marginLeft: '240px', marginTop: '20px' }}>
            {/* Top Bar: Back Button & Actions */}
            <div className="action-bar no-print" style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                <div>
                    {onBack && (
                        <button onClick={onBack} style={styles.backBtn}>
                            <ArrowLeft size={18} /> Πίσω στη λίστα
                        </button>
                    )}
                </div>

                <div style={{display:'flex', gap:'10px'}}>
                    <button onClick={handlePrint} style={{...styles.actionBtn, background:'#607d8b', color:'white'}}>
                        <Printer size={18}/> Εκτύπωση
                    </button>
                    <button onClick={handleBookVisit} style={{...styles.actionBtn, background:'#00bcd4', color:'white'}}>
                        <Stethoscope size={18}/> Νέα Επίσκεψη
                    </button>
                    <button onClick={handleReportMissing} style={{...styles.actionBtn, background:'#d32f2f', color:'white'}}>
                        <AlertTriangle size={18}/> Δήλωση Εξαφάνισης
                    </button>
                </div>
            </div>

            {/* Main Folder Content (Printable Area) */}
            <div className="printable-content">
                <OwnerMedicalFolder 
                    selectedPet={pet} 
                    owner={user}
                    onSavePet={handleSaveInfo}
                    defaultTab={initialTab} // <--- Πέρασμα στο Folder ως defaultTab
                />
            </div>
        </div>
    );
};

const styles = {
    backBtn: {
        display:'flex', alignItems:'center', gap:'5px', background:'transparent', 
        border:'none', color:'#555', cursor:'pointer', fontSize:'1rem', fontWeight:'bold'
    },
    actionBtn: {
        display:'flex', alignItems:'center', gap:'8px', padding:'10px 15px', 
        border:'none', borderRadius:'6px', cursor:'pointer', fontWeight:'bold', fontSize:'0.9rem'
    }
};

export default OwnerPetDetailView;