import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, Calendar, CheckCircle, AlertTriangle, Home, Check, FileText, Map as MapIcon, CreditCard } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Εικόνες Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

// Fix Leaflet Icons
let DefaultIcon = L.icon({
    iconUrl: icon, shadowUrl: iconShadow,
    iconSize: [25, 41], iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- MAP PICKER COMPONENT ---
const LocationPicker = ({ onLocationSelect, initialPos }) => {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            // Reverse Geocoding
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                .then(res => res.json())
                .then(data => {
                    let address = "Επιλεγμένη τοποθεσία";
                    if (data && data.display_name) {
                        address = data.display_name.split(',').slice(0, 2).join(',');
                    }
                    onLocationSelect(lat, lng, address);
                });
        }
    });
    return initialPos && initialPos.lat ? <Marker position={[initialPos.lat, initialPos.lng]} /> : null;
};

const OwnerFormsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Notification Sighting Data
    const sightingData = location.state?.sightingData;

    const [myMissingPets, setMyMissingPets] = useState([]);

    // Wizard State
    const [activeWizardPet, setActiveWizardPet] = useState(null);
    const [step, setStep] = useState(1);
    const [isSuccess, setIsSuccess] = useState(false);

    const [returnFormData, setReturnFormData] = useState({
        ownerName: '',
        ownerPhone: '',
        ownerAFM: '',
        foundDate: new Date().toISOString().split('T')[0],
        foundLocation: '',
        foundLat: 37.98,
        foundLng: 23.72,
        city: '',
        zipCode: ''
    });

    // --- 1. ΑΡΧΙΚΟΠΟΙΗΣΗ ---
    useEffect(() => {
        if (sightingData && user) {
            fetch(`http://localhost:5000/pets/${sightingData.petId}`)
                .then(res => res.json())
                .then(pet => {
                    setActiveWizardPet(pet);
                    setReturnFormData(prev => ({
                        ...prev,
                        ownerName: user.name + ' ' + user.surname,
                        ownerPhone: user.phone || '',
                        ownerAFM: user.afm || '',
                        foundLocation: sightingData.location || sightingData.foundLocation,
                        foundDate: sightingData.dateReported ? sightingData.dateReported.split('/').reverse().join('-') : new Date().toISOString().split('T')[0]
                    }));
                });
        } else if (user) {
            fetch('http://localhost:5000/pets')
                .then(res => res.json())
                .then(data => {
                    const myMissing = data.filter(p => p.ownerPhone === user.phone);
                    setMyMissingPets(myMissing);
                });
        }
    }, [sightingData, user]);

    // --- AUTO-FILL ---
    useEffect(() => {
        if (activeWizardPet && user && !sightingData) {
            setReturnFormData(prev => ({
                ...prev,
                ownerName: user.name + ' ' + user.surname,
                ownerPhone: user.phone || '',
                ownerAFM: user.afm || ''
            }));
        }
    }, [activeWizardPet, user, sightingData]);

    // --- SUBMIT ---
    const handleFinalSubmit = async () => {
        try {
            await fetch(`http://localhost:5000/pets/${activeWizardPet.id}`, { method: 'DELETE' });
            if (sightingData) {
                await fetch(`http://localhost:5000/sightings/${sightingData.id}`, { method: 'DELETE' });
            }
            setIsSuccess(true);
            setTimeout(() => { navigate('/owner'); }, 3000);
        } catch (err) {
            console.error(err);
            alert("Υπήρξε πρόβλημα με τη σύνδεση.");
        }
    };

    if (isSuccess) {
        return (
            <div className="landing-container">
                <Header /><Breadcrumb paths={[{ name: "Επιστροφή", url: null }]} /><VetNavbar />
                <div className="main-content-layout" style={{ padding: '60px', textAlign: 'center', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ animation: 'fadeIn 0.5s' }}>
                        <div style={{ width: '80px', height: '80px', background: '#4CAF50', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <Check size={50} color="white" />
                        </div>
                        <h2 style={{ color: '#2e7d32' }}>Η διαδικασία ολοκληρώθηκε!</h2>
                        <p style={{ fontSize: '1.1rem', color: '#555' }}>Το κατοικίδιο αφαιρέθηκε επιτυχώς από τη λίστα αγνοουμένων.</p>
                        <p style={{ fontSize: '0.9rem', color: '#999', marginTop: '20px' }}>Ανακατεύθυνση...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="landing-container">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: activeWizardPet ? "Δήλωση Επιστροφής" : "Δηλώσεις & Ενέργειες", url: null }]} />

            <div className="main-content-layout" style={{ display: 'flex', minHeight: '80vh' }}>
                <div style={{ width: '250px', flexShrink: 0 }}>
                    <VetNavbar />
                </div>

                <div style={{ flex: 1, padding: '40px', background: '#f8f9fa' }}>

                    {/* === WIZARD AREA === */}
                    {activeWizardPet ? (
                        <div style={{ maxWidth: '800px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>

                            {/* Progress Bar με Εικονίδια ΚΑΙ Ονομασίες */}
                            <div className="wizard-progress" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
                                {/* Γραμμή Φόντου */}
                                <div style={{ position: 'absolute', top: '17px', left: 0, right: 0, height: '2px', background: '#e0e0e0', zIndex: 1 }}>
                                    <div style={{ width: `${((step - 1) / 3) * 100}%`, height: '100%', background: '#4CAF50', transition: 'all 0.3s' }}></div>
                                </div>

                                {[
                                    { num: 1, icon: <User size={18} />, label: 'Προσωπικά' },
                                    { num: 2, icon: <FileText size={18} />, label: 'Στοιχεία' },
                                    { num: 3, icon: <MapIcon size={18} />, label: 'Τοποθεσία' },
                                    { num: 4, icon: <Check size={18} />, label: 'Επισκόπηση' }
                                ].map(s => (
                                    <div key={s.num} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '80px' }}>
                                        {/* Κύκλος */}
                                        <div style={{
                                            width: '35px', height: '35px', borderRadius: '50%',
                                            background: step >= s.num ? '#4CAF50' : '#e0e0e0',
                                            color: step >= s.num ? 'white' : '#777',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 'bold', marginBottom: '5px', transition: 'all 0.3s'
                                        }}>
                                            {s.icon}
                                        </div>
                                        {/* Ονομασία Σταδίου */}
                                        <span style={{
                                            fontSize: '0.75rem',
                                            color: step >= s.num ? '#2e7d32' : '#999',
                                            fontWeight: step === s.num ? 'bold' : 'normal',
                                            textAlign: 'center'
                                        }}>
                                            {s.label}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#2e7d32' }}>
                                {step === 1 && "Βήμα 1: Προσωπικά Στοιχεία"}
                                {step === 2 && "Βήμα 2: Αρχική Δήλωση"}
                                {step === 3 && "Βήμα 3: Λεπτομέρειες Εύρεσης"}
                                {step === 4 && "Βήμα 4: Επισκόπηση & Διαγραφή"}
                            </h2>

                            {/* Step 1: User Info */}
                            {step === 1 && (
                                <div style={{ animation: 'fadeIn 0.5s' }}>
                                    <p style={{ color: '#666', marginBottom: '15px' }}>Επιβεβαιώστε τα στοιχεία σας (συμπληρώνονται αυτόματα).</p>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Ονοματεπώνυμο</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerName} readOnly /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Τηλέφωνο</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerPhone} readOnly /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>ΑΦΜ</label><div style={{ display: 'flex', alignItems: 'center' }}><CreditCard size={18} style={{ marginRight: '8px', color: '#666' }} /><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerAFM} readOnly /></div></div>
                                </div>
                            )}

                            {/* Step 2: Pet Info */}
                            {step === 2 && (
                                <div style={{ animation: 'fadeIn 0.5s' }}>
                                    <p style={{ color: '#666', marginBottom: '15px' }}>Η αρχική δήλωση απώλειας που είχατε κάνει:</p>
                                    <div style={{ display: 'flex', gap: '20px', background: '#f9f9f9', padding: '20px', borderRadius: '10px' }}>
                                        <img src={activeWizardPet.image} alt="pet" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} onError={e => e.target.style.display = 'none'} />
                                        <div>
                                            <h3 style={{ margin: 0 }}>{activeWizardPet.name}</h3>
                                            <p style={{ margin: '5px 0', color: '#666' }}>Δηλώθηκε: <strong>{activeWizardPet.date}</strong></p>
                                            <p style={{ margin: '5px 0', color: '#666' }}>Περιοχή Απώλειας: <strong>{activeWizardPet.location}</strong></p>
                                            <div style={{ marginTop: '10px', color: '#d32f2f', fontWeight: 'bold', fontSize: '0.9rem' }}><AlertTriangle size={16} style={{ verticalAlign: 'middle' }} /> Κατάσταση: ΑΓΝΟΟΥΜΕΝΟ</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Location/Map */}
                            {step === 3 && (
                                <div style={{ animation: 'fadeIn 0.5s' }}>
                                    <p style={{ color: '#666', marginBottom: '15px' }}>Επιλέξτε στο χάρτη πού βρέθηκε το ζώο.</p>
                                    <div style={{ height: '300px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
                                        <MapContainer center={[returnFormData.foundLat, returnFormData.foundLng]} zoom={12} style={{ height: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            <LocationPicker onLocationSelect={(lat, lng, addr) => setReturnFormData({ ...returnFormData, foundLat: lat, foundLng: lng, foundLocation: addr })} initialPos={{ lat: returnFormData.foundLat, lng: returnFormData.foundLng }} />
                                        </MapContainer>
                                    </div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Ημερομηνία Εύρεσης *</label><input type="date" className="green-border-input" style={{ width: '100%' }} value={returnFormData.foundDate} onChange={e => setReturnFormData({ ...returnFormData, foundDate: e.target.value })} /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Τοποθεσία (Από Χάρτη) *</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.foundLocation} onChange={e => setReturnFormData({ ...returnFormData, foundLocation: e.target.value })} /></div>
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <div style={{ flex: 1 }}><label style={{ fontWeight: 'bold' }}>Πόλη *</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.city} onChange={e => setReturnFormData({ ...returnFormData, city: e.target.value })} placeholder="π.χ. Αθήνα" /></div>
                                        <div style={{ flex: 1 }}><label style={{ fontWeight: 'bold' }}>ΤΚ</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.zipCode} onChange={e => setReturnFormData({ ...returnFormData, zipCode: e.target.value })} /></div>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Review */}
                            {step === 4 && (
                                <div style={{ animation: 'fadeIn 0.5s', background: '#e8f5e9', padding: '25px', borderRadius: '10px' }}>
                                    <h3 style={{ marginTop: 0, color: '#2e7d32' }}>Σύνοψη</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '0.95rem' }}>
                                        <div><strong>Ζώο:</strong> {activeWizardPet.name}</div>
                                        <div><strong>Ιδιοκτήτης:</strong> {returnFormData.ownerName}</div>
                                        <div><strong>ΑΦΜ:</strong> {returnFormData.ownerAFM}</div>
                                        <div><strong>Ημερομηνία:</strong> {returnFormData.foundDate}</div>
                                        <div style={{ gridColumn: '1/-1' }}><strong>Τοποθεσία:</strong> {returnFormData.foundLocation} {returnFormData.city ? `, ${returnFormData.city}` : ''}</div>
                                    </div>
                                    <hr style={{ borderColor: '#c8e6c9', margin: '15px 0' }} />
                                    <p style={{ fontSize: '0.9rem', color: '#555', fontStyle: 'italic' }}>Πατώντας "Υποβολή", η αγγελία εξαφάνισης θα <strong>διαγραφεί οριστικά</strong>.</p>
                                </div>
                            )}

                            {/* Navigation Buttons */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                                {step > 1 && <button onClick={() => setStep(step - 1)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#eee' }}>Πίσω</button>}
                                {step === 1 && <button onClick={() => { setActiveWizardPet(null); setStep(1); navigate('/owner'); }} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#f44336', color: 'white' }}>Ακύρωση</button>}

                                {step < 4 ?
                                    <button onClick={() => setStep(step + 1)}
                                        disabled={step === 3 && (!returnFormData.foundDate || !returnFormData.foundLocation)}
                                        style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: (step === 3 && (!returnFormData.foundDate || !returnFormData.foundLocation)) ? '#ccc' : '#4CAF50', color: 'white', cursor: 'pointer' }}>
                                        Επόμενο
                                    </button>
                                    :
                                    <button onClick={handleFinalSubmit} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: '#2e7d32', color: 'white', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                                        Υποβολή & Διαγραφή
                                    </button>
                                }
                            </div>
                        </div>

                    ) : (

                        /* === LIST OF MISSING PETS === */
                        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                            <h2 style={{ color: '#333', marginBottom: '20px', borderBottom: '2px solid #2196F3', paddingBottom: '10px' }}>Οι Ενεργές Δηλώσεις μου</h2>
                            {myMissingPets.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '50px', background: 'white', borderRadius: '12px', color: '#666' }}>
                                    <CheckCircle size={48} color="#4CAF50" style={{ marginBottom: '10px' }} />
                                    <h3>Κανένα αγνοούμενο κατοικίδιο!</h3>
                                    <p>Δεν έχετε ενεργές αγγελίες εξαφάνισης αυτή τη στιγμή.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gap: '20px' }}>
                                    {myMissingPets.map(pet => (
                                        <div key={pet.id} style={{ display: 'flex', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', alignItems: 'center', gap: '20px', borderLeft: '5px solid #d32f2f' }}>
                                            <img src={pet.image} alt={pet.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '50%' }} onError={e => e.target.style.display = 'none'} />
                                            <div style={{ flex: 1 }}>
                                                <h3 style={{ margin: '0 0 5px 0' }}>{pet.name}</h3>
                                                <div style={{ color: '#666', fontSize: '0.9rem' }}><MapPin size={14} style={{ verticalAlign: 'middle' }} /> Χάθηκε: {pet.location}</div>
                                                <div style={{ color: '#666', fontSize: '0.9rem' }}><Calendar size={14} style={{ verticalAlign: 'middle' }} /> Ημερ/νία: {pet.date}</div>
                                            </div>
                                            <button
                                                onClick={() => { setActiveWizardPet(pet); setStep(1); }}
                                                style={{ background: '#4CAF50', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 2px 5px rgba(76, 175, 80, 0.3)' }}
                                            >
                                                <Home size={18} /> Το Βρήκα / Επέστρεψε
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>
            <Footer />
        </div>
    );
};

export default OwnerFormsPage;