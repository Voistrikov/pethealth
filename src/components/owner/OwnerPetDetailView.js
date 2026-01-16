import React from 'react';
import OwnerMedicalFolder from './OwnerMedicalFolder';
import { useAuth } from '../../components/AuthContext';

const OwnerPetDetailView = ({ pet, onUpdate, initialTab }) => {
    const { user } = useAuth();

    // Η λογική save παραμένει εδώ για να την περάσουμε στο Folder
    const handleSaveInfo = async (updatedPetData) => {
         // (Εδώ η λογική update που είχες ήδη παραμένει ίδια, δεν την αλλάζω)
         // Απλά για συντομία στον κώδικα εδώ:
         try {
            const payload = { ...pet, name: updatedPetData.name };
            const res = await fetch(`http://localhost:5000/users/${user.id}`);
            const userData = await res.json();
            const updatedPets = userData.owner_details.pets.map(p => p.pet_id === pet.pet_id ? payload : p);
            
            await fetch(`http://localhost:5000/users/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ owner_details: { ...userData.owner_details, pets: updatedPets } })
            });
            onUpdate(payload);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="pet-detail-view" style={{ width: '100%' }}>
            {/* Αφαιρέθηκε το Action Bar από εδώ. 
                Τώρα δείχνει μόνο το περιεχόμενο (Φάκελος/Tabs) 
                το οποίο θα "ανέβει" πιο ψηλά στη σελίδα. */}
                
            <div className="printable-content">
                <OwnerMedicalFolder 
                    selectedPet={pet} 
                    owner={user}
                    onSavePet={handleSaveInfo}
                    defaultTab={initialTab}
                />
            </div>
        </div>
    );
};

export default OwnerPetDetailView;