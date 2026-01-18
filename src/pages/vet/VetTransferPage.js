import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, Check, AlertTriangle, User, ArrowLeft } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar';
import '../../styles/SubPages.css';
import { useVetPatient } from '../../components/VetPatientContext';

const VetTransferPage = () => {
    const navigate = useNavigate();
    const { selectedPet, searchResult, setSearchResult, setSelectedPet } = useVetPatient();

    const [step, setStep] = useState(1);
    const [afm, setAfm] = useState('');
    const [newOwner, setNewOwner] = useState(null);
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (!selectedPet || !searchResult) {
            navigate('/vet/my-patient');
        }
    }, [selectedPet, searchResult, navigate]);

    if (!selectedPet) return null;

    const handleSearchOwner = async () => {
        setError('');
        try {
            const res = await fetch('http://localhost:5000/users');
            const users = await res.json();
            const found = users.find(u => u.role === 'owner' && u.afm === afm);

            if (!found) {
                setError('Δεν βρέθηκε ιδιοκτήτης με αυτό το ΑΦΜ.');
                return;
            }
            if (found.id === searchResult.owner.id) {
                setError('Το ζώο ανήκει ήδη σε αυτόν τον ιδιοκτήτη.');
                return;
            }
            setNewOwner(found);
            setStep(2);
        } catch (err) {
            console.error(err);
            setError('Σφάλμα επικοινωνίας.');
        }
    };

    const handleConfirmTransfer = async () => {
        try {
            // 1. Prepare Data
            const petToTransfer = { ...selectedPet };

            // Remove from old owner
            const oldOwner = { ...searchResult.owner };
            oldOwner.owner_details.pets = oldOwner.owner_details.pets.filter(p => p.pet_id !== petToTransfer.pet_id);

            // Add to new owner
            const targetOwner = { ...newOwner };
            if (!targetOwner.owner_details) targetOwner.owner_details = {};
            if (!targetOwner.owner_details.pets) targetOwner.owner_details.pets = [];
            targetOwner.owner_details.pets.push(petToTransfer);

            // 2. Execute Updates
            await fetch(`http://localhost:5000/users/${oldOwner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(oldOwner)
            });

            await fetch(`http://localhost:5000/users/${targetOwner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(targetOwner)
            });

            setIsSuccess(true);

            // Update Context to reflect loss of pet from current view
            // OR we could just clear everything. Let's clear to force new search or show updated list.
            // Since we are still on "My Patient" flow, showing the OLD owner with ONE LESS pet is accurate.
            setSearchResult(prev => ({ ...prev, owner: oldOwner, pets: oldOwner.owner_details.pets }));
            setSelectedPet(null); // Deselect the transferred pet

        } catch (err) {
            console.error(err);
            setError('Αποτυχία ολοκλήρωσης μεταβίβασης.');
        }
    };

    if (isSuccess) {
        return (
            <div className="landing-container">
                <Header />
                <div className="page-container" style={{ backgroundColor: '#f8f9fa' }}>
                    <div className="main-area" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                        <div style={{ background: '#d4edda', color: '#155724', padding: '40px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                            <Check size={64} style={{ marginBottom: '20px' }} />
                            <h2>Η Μεταβίβαση Ολοκληρώθηκε!</h2>
                            <p style={{ fontSize: '1.1rem', marginTop: '10px' }}>
                                Το κατοικίδιο <strong>{selectedPet?.name}</strong> μεταβιβάστηκε επιτυχώς στον/ην <strong>{newOwner?.first_name} {newOwner?.last_name}</strong>.
                            </p>
                            <button
                                onClick={() => navigate('/vet/my-patient')}
                                style={{ marginTop: '30px', padding: '12px 24px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem' }}
                            >
                                Επιστροφή στους Ασθενείς
                            </button>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="landing-container">
            <Header />
            <Breadcrumb
                paths={[
                    { name: "Κτηνίατρος", url: "/vet" },
                    { name: "ο Ασθενής μου", url: "/vet/my-patient" },
                    { name: "Μεταβίβαση", url: null }
                ]}
            />

            <div className="page-container" style={{ backgroundColor: '#f8f9fa' }}>
                <VetNavbar />

                <div className="main-area">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <button onClick={() => navigate('/vet/my-patient')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <ArrowLeft size={24} color="#2c3e50" />
                        </button>
                        <h1 className="page-title" style={{ marginBottom: 0 }}>Μεταβίβαση: {selectedPet.name} ({selectedPet.microchip})</h1>
                    </div>

                    <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', maxWidth: '800px', margin: '0 auto' }}>

                        {/* Progress Stepper */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '15px', left: '20%', right: '20%', height: '2px', background: '#eee', zIndex: 0 }}></div>
                            <div style={{ display: 'flex', gap: '80px', position: 'relative', zIndex: 1 }}>
                                <StepIndicator num={1} active={step >= 1} label="Αναζήτηση" />
                                <StepIndicator num={2} active={step >= 2} label="Στοιχεία Νέου Ιδιοκτήτη" />
                                <StepIndicator num={3} active={step >= 3} label="Επιβεβαίωση" />
                            </div>
                        </div>

                        {error && <div className="error-message" style={{ marginBottom: '20px' }}>{error}</div>}

                        {/* STEP 1: Search */}
                        {step === 1 && (
                            <div style={{ textAlign: 'center' }}>
                                <h3>Βήμα 1: Αναζήτηση Νέου Ιδιοκτήτη</h3>
                                <p style={{ color: '#666', marginBottom: '20px' }}>Εισάγετε το ΑΦΜ του ατόμου στο οποίο θα μεταβιβαστεί το ζώο.</p>
                                <div style={{ display: 'flex', gap: '10px', maxWidth: '400px', margin: '0 auto' }}>
                                    <input
                                        type="text"
                                        placeholder="ΑΦΜ (π.χ. 123456789)"
                                        value={afm}
                                        onChange={(e) => setAfm(e.target.value)}
                                        style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '1rem' }}
                                    />
                                    <button
                                        onClick={handleSearchOwner}
                                        style={{ padding: '0 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                                    >
                                        <Search />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: Details */}
                        {step === 2 && newOwner && (
                            <div>
                                <h3>Βήμα 2: Έλεγχος Στοιχείων</h3>
                                <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Ονοματεπώνυμο</label>
                                        <div style={{ fontSize: '1.1rem' }}>{newOwner.first_name} {newOwner.last_name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>ΑΦΜ</label>
                                        <div style={{ fontSize: '1.1rem' }}>{newOwner.afm}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Τηλέφωνο</label>
                                        <div style={{ fontSize: '1.1rem' }}>{newOwner.phone || '-'}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Email</label>
                                        <div style={{ fontSize: '1.1rem' }}>{newOwner.email}</div>
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px', color: '#7f8c8d' }}>Διεύθυνση</label>
                                        <div style={{ fontSize: '1.1rem' }}>{newOwner.address || '-'}</div>
                                    </div>
                                </div>
                                <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
                                    <button onClick={() => setStep(1)} style={{ padding: '10px 20px', border: '1px solid #ccc', background: 'transparent', borderRadius: '6px', cursor: 'pointer' }}>
                                        Πίσω
                                    </button>
                                    <button onClick={() => setStep(3)} style={{ padding: '10px 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        Συνέχεια <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: Confirm */}
                        {step === 3 && (
                            <div>
                                <h3>Βήμα 3: Τελική Επισκόπηση</h3>
                                <div style={{ background: '#fff3cd', color: '#856404', padding: '15px', borderRadius: '6px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <AlertTriangle size={24} />
                                    <div>
                                        <strong>Προσοχή:</strong> Η ενέργεια αυτή είναι οριστική. Το ζώο θα αφαιρεθεί από τον τρέχοντα ιδιοκτήτη.
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', alignItems: 'center', marginBottom: '30px' }}>
                                    <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #eee', borderRadius: '8px' }}>
                                        <div style={{ fontWeight: 'bold', color: '#e74c3c' }}>Τρέχων Ιδιοκτήτης</div>
                                        <div style={{ fontSize: '1.2rem', margin: '10px 0' }}>{searchResult.owner.first_name} {searchResult.owner.last_name}</div>
                                        <div style={{ color: '#666' }}>{searchResult.owner.afm}</div>
                                    </div>

                                    <div style={{ textAlign: 'center' }}>
                                        <ChevronRight size={32} color="#aaa" />
                                    </div>

                                    <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #27ae60', background: '#f0fff4', borderRadius: '8px' }}>
                                        <div style={{ fontWeight: 'bold', color: '#27ae60' }}>Νέος Ιδιοκτήτης</div>
                                        <div style={{ fontSize: '1.2rem', margin: '10px 0' }}>{newOwner.first_name} {newOwner.last_name}</div>
                                        <div style={{ color: '#666' }}>{newOwner.afm}</div>
                                    </div>
                                </div>

                                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '6px' }}>
                                    <h4>Στοιχεία Κατοικιδίου</h4>
                                    <p><strong>Όνομα:</strong> {selectedPet.name}</p>
                                    <p><strong>Microchip:</strong> {selectedPet.microchip}</p>
                                </div>

                                <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
                                    <button onClick={() => setStep(2)} style={{ padding: '10px 20px', border: '1px solid #ccc', background: 'transparent', borderRadius: '6px', cursor: 'pointer' }}>
                                        Πίσω
                                    </button>
                                    <button onClick={handleConfirmTransfer} style={{ padding: '12px 30px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Check size={20} /> Ολοκλήρωση Μεταβίβασης
                                    </button>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

const StepIndicator = ({ num, active, label }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
        <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: active ? '#3498db' : 'white',
            color: active ? 'white' : '#ccc',
            border: `2px solid ${active ? '#3498db' : '#ccc'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
        }}>
            {num}
        </div>
        <div style={{ fontSize: '0.8rem', color: active ? '#2c3e50' : '#ccc', fontWeight: active ? 'bold' : 'normal' }}>{label}</div>
    </div>
);

export default VetTransferPage;
