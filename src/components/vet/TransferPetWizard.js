import React, { useState } from 'react';
import { Search, User, Check, AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react';

const TransferPetWizard = ({ currentOwner, pet, onCancel, onComplete }) => {
    const [step, setStep] = useState(1);
    const [targetAfm, setTargetAfm] = useState('');
    const [targetOwner, setTargetOwner] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Step 1: Search Owner
    const handleSearchOwner = async () => {
        if (!targetAfm) {
            setError('Παρακαλώ εισάγετε ΑΦΜ.');
            return;
        }
        if (targetAfm === currentOwner.afm) {
            setError('Δεν μπορείτε να μεταβιβάσετε το ζώο στον ίδιο ιδιοκτήτη.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await fetch('http://localhost:5000/users');
            const users = await res.json();
            const found = users.find(u => u.role === 'owner' && u.afm === targetAfm);

            if (found) {
                setTargetOwner(found);
                setStep(2);
            } else {
                setError('Δεν βρέθηκε ιδιοκτήτης με αυτό το ΑΦΜ.');
            }
        } catch (err) {
            setError('Σφάλμα σύνδεσης.');
        } finally {
            setLoading(false);
        }
    };

    // Final Submit
    const handleTransfer = async () => {
        setLoading(true);
        try {
            // Deep clone to avoid mutating props/state directly
            const updatedOldOwner = JSON.parse(JSON.stringify(currentOwner));

            // 1. Remove from Old Owner
            if (updatedOldOwner.owner_details && updatedOldOwner.owner_details.pets) {
                updatedOldOwner.owner_details.pets = updatedOldOwner.owner_details.pets.filter(p => p.pet_id !== pet.pet_id);
            }

            // 2. Add to New Owner
            const updatedNewOwner = JSON.parse(JSON.stringify(targetOwner));
            if (!updatedNewOwner.owner_details) updatedNewOwner.owner_details = {};
            if (!updatedNewOwner.owner_details.pets) updatedNewOwner.owner_details.pets = [];

            // Update pet's owner_id
            const petToAdd = { ...pet, owner_id: updatedNewOwner.id };
            updatedNewOwner.owner_details.pets.push(petToAdd);

            // API Calls
            // Update Old Owner
            await fetch(`http://localhost:5000/users/${currentOwner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedOldOwner)
            });

            // Update New Owner
            await fetch(`http://localhost:5000/users/${targetOwner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedNewOwner)
            });

            onComplete(updatedNewOwner); // Pass new owner for success msg
        } catch (err) {
            console.error("Transfer Error:", err);
            setError('Η μεταβίβαση απέτυχε.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wizard-container" style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#2980b9', marginBottom: '10px' }}>Μεταβίβαση Κατοικιδίου</h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 1 ? '#3498db' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 2 ? '#3498db' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 3 ? '#3498db' : '#ecf0f1' }}></div>
                </div>
            </div>

            {/* Content */}
            {step === 1 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <p style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
                        Εισάγετε το ΑΦΜ του νέου ιδιοκτήτη για αναζήτηση.
                    </p>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            className="green-border-input"
                            placeholder="ΑΦΜ Νέου Ιδιοκτήτη"
                            value={targetAfm}
                            onChange={(e) => setTargetAfm(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button
                            onClick={handleSearchOwner}
                            disabled={loading}
                            style={{ background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', padding: '0 20px', cursor: 'pointer' }}
                        >
                            {loading ? '...' : <Search size={20} />}
                        </button>
                    </div>
                    {error && <div style={{ color: '#e74c3c', marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}><AlertTriangle size={16} /> {error}</div>}
                </div>
            )}

            {step === 2 && targetOwner && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <h3 style={{ fontSize: '1.1rem', color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Στοιχεία Νέου Ιδιοκτήτη</h3>
                    <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginTop: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                            <div style={{ width: '50px', height: '50px', background: '#e0e0e0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={24} color="#7f8c8d" />
                            </div>
                            <div>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{targetOwner.first_name} {targetOwner.last_name}</div>
                                <div style={{ color: '#666', fontSize: '0.9rem' }}>ΑΦΜ: {targetOwner.afm}</div>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#555' }}>
                            <p><strong>Τηλέφωνο:</strong> {targetOwner.phone || '-'}</p>
                            <p><strong>Διεύθυνση:</strong> {targetOwner.address || '-'} {targetOwner.city ? `, ${targetOwner.city}` : ''} {targetOwner.zip ? `TK ${targetOwner.zip}` : ''}</p>
                        </div>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <div style={{ background: '#fff3cd', color: '#856404', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #ffeeba' }}>
                        <AlertTriangle size={20} style={{ verticalAlign: 'bottom', marginRight: '5px' }} />
                        <strong>Προσοχή:</strong> Η ενέργεια αυτή θα αφαιρέσει το ζώο από τον τρέχοντα ιδιοκτήτη.
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <h4 style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>ΖΩΟ ΠΡΟΣ ΜΕΤΑΒΙΒΑΣΗ</h4>
                            <div style={{ fontWeight: 'bold', color: '#2c3e50' }}>{pet.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#999' }}>Microchip: {pet.microchip}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h4 style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>ΝΕΟΣ ΙΔΙΟΚΤΗΤΗΣ</h4>
                            <div style={{ fontWeight: 'bold', color: '#2c3e50' }}>{targetOwner.first_name} {targetOwner.last_name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#999' }}>ΑΦΜ: {targetOwner.afm}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={onCancel} style={{ padding: '10px 20px', border: 'none', background: '#f1f2f6', color: '#7f8c8d', borderRadius: '6px', cursor: 'pointer' }}>Ακύρωση</button>

                <div>
                    {step === 2 && (
                        <button onClick={() => setStep(1)} style={{ marginRight: '10px', padding: '10px 20px', border: '1px solid #ddd', background: 'white', color: '#666', borderRadius: '6px', cursor: 'pointer' }}>
                            <ChevronLeft size={16} /> Πίσω
                        </button>
                    )}

                    {step === 2 && (
                        <button onClick={() => setStep(3)} style={{ padding: '10px 20px', border: 'none', background: '#3498db', color: 'white', borderRadius: '6px', cursor: 'pointer' }}>
                            Επιβεβαίωση <ChevronRight size={16} />
                        </button>
                    )}

                    {step === 3 && (
                        <button onClick={handleTransfer} disabled={loading} style={{ padding: '10px 20px', border: 'none', background: '#27ae60', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                            {loading ? 'Επεξεργασία...' : <><Check size={16} /> Ολοκλήρωση</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TransferPetWizard;
