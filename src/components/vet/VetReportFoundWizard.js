import React, { useState } from 'react';
import { Check, Calendar, Activity, MessageSquare, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

const VetReportFoundWizard = ({ pet, owner, onCancel, onComplete }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        healthCheck: false,
        comments: ''
    });

    const [successOwner, setSuccessOwner] = useState(null);

    const updates = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Update Pet Status to 'ok' in Owner Record
            const updatedPet = { ...pet, status: 'ok' };
            const updatedOwner = { ...owner };
            updatedOwner.owner_details.pets = updatedOwner.owner_details.pets.map(p =>
                p.pet_id === pet.pet_id ? updatedPet : p
            );

            await fetch(`http://localhost:5000/users/${owner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedOwner)
            });

            // 2. Remove from Missing Pets (/pets)
            // Try to find the pet in /pets by ID or microchip
            // Since we might not know the exact ID in /pets if it was generated differently,
            // we will try to delete using pet_id first.
            try {
                await fetch(`http://localhost:5000/pets/${pet.pet_id}`, { method: 'DELETE' });
            } catch (ignore) {
                // proceed even if delete fails (e.g. if ID didn't match directly, though it should based on our logic)
                console.log("Could not delete from /pets directly", ignore);
            }

            // onComplete(updatedOwner); // Removed to show success step
            setSuccessOwner(updatedOwner);
            setStep(4);
        } catch (err) {
            console.error(err);
            setError('Η διαδικασία απέτυχε.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wizard-container" style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#27ae60', marginBottom: '10px' }}>Δήλωση Εύρεσης</h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 1 ? '#27ae60' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 2 ? '#27ae60' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 3 ? '#27ae60' : '#ecf0f1' }}></div>
                </div>
            </div>

            {/* Step 1: Verify Pet */}
            {step === 1 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#555' }}>Βρέθηκε το ζώο;</h3>
                    <div style={{ display: 'flex', gap: '20px', background: '#fcfcfc', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
                        <img src={pet.image || '/assets/paw-placeholder.png'} alt={pet.name} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} onError={e => e.target.style.display = 'none'} />
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{pet.name}</div>
                            <div style={{ color: '#e67e22', fontWeight: 'bold' }}>Κατάσταση: ΑΓΝΟΟΥΜΕΝΟ</div>
                            <div>Microchip: {pet.microchip}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 2: Details */}
            {step === 2 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#555' }}>Λεπτομέρειες Επιστροφής</h3>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Ημερομηνία Εύρεσης</label>
                        <div style={{ position: 'relative' }}>
                            <Calendar size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
                            <input
                                type="date"
                                className="green-border-input"
                                style={{ width: '100%', paddingLeft: '35px' }}
                                value={formData.date}
                                onChange={e => updates('date', e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', background: '#f9f9f9', padding: '10px', borderRadius: '8px', border: '1px solid #eee' }}>
                            <input
                                type="checkbox"
                                checked={formData.healthCheck}
                                onChange={e => updates('healthCheck', e.target.checked)}
                                style={{ width: '20px', height: '20px' }}
                            />
                            <span><Activity size={18} style={{ verticalAlign: 'middle', marginRight: '5px', color: '#e74c3c' }} /> Έγινε κλινικός έλεγχος;</span>
                        </label>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Σχόλια / Κατάσταση Υγείας</label>
                        <div style={{ position: 'relative' }}>
                            <MessageSquare size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
                            <textarea
                                className="green-border-input"
                                style={{ width: '100%', paddingLeft: '35px', minHeight: '80px' }}
                                placeholder="Π.χ. Το ζώο βρέθηκε σε καλή κατάσταση..."
                                value={formData.comments}
                                onChange={e => updates('comments', e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
                <div style={{ animation: 'fadeIn 0.3s', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', background: '#d4edda', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                        <CheckCircle size={40} color="#155724" />
                    </div>
                    <h3 style={{ color: '#155724' }}>Είστε έτοιμοι;</h3>
                    <p style={{ color: '#555', marginBottom: '20px' }}>
                        Το ζώο θα αφαιρεθεί από τη λίστα αγνοουμένων και η κατάστασή του θα επανέλθει στο φυσιολογικό.
                    </p>
                    {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
                <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s', padding: '20px 0' }}>
                    <div style={{ width: '80px', height: '80px', background: '#d4edda', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                        <CheckCircle size={40} color="#155724" />
                    </div>
                    <h3 style={{ color: '#155724', marginBottom: '10px' }}>Επιτυχής Εύρεση!</h3>
                    <p style={{ color: '#555', marginBottom: '30px' }}>
                        Το ζώο <strong>{pet.name}</strong> βρέθηκε και ενημερώθηκε η κατάστασή του.
                    </p>
                    <button
                        onClick={() => onComplete(successOwner)}
                        style={{ padding: '12px 30px', border: 'none', background: '#27ae60', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                    >
                        Κλείσιμο
                    </button>
                </div>
            )}

            {/* Buttons */}
            {step < 4 && (
                <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={onCancel} style={{ padding: '10px 20px', border: 'none', background: '#f1f2f6', color: '#7f8c8d', borderRadius: '6px', cursor: 'pointer' }}>Ακύρωση</button>

                    <div>
                        {step > 1 && (
                            <button onClick={() => setStep(step - 1)} style={{ marginRight: '10px', padding: '10px 20px', border: '1px solid #ddd', background: 'white', color: '#666', borderRadius: '6px', cursor: 'pointer' }}>
                                <ChevronLeft size={16} /> Πίσω
                            </button>
                        )}

                        {step < 3 ? (
                            <button onClick={() => setStep(step + 1)} style={{ padding: '10px 20px', border: 'none', background: '#27ae60', color: 'white', borderRadius: '6px', cursor: 'pointer' }}>
                                Επόμενο <ChevronRight size={16} />
                            </button>
                        ) : (
                            <button onClick={handleSubmit} disabled={loading} style={{ padding: '10px 20px', border: 'none', background: '#219150', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                {loading ? 'Επεξεργασία...' : <><Check size={16} /> Ολοκλήρωση</>}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VetReportFoundWizard;
