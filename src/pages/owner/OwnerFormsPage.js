import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, Calendar, CheckCircle, AlertTriangle, Home, Check, FileText, Map as MapIcon, CreditCard, MessageCircle, ArrowRight } from 'lucide-react';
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
    const navigate = useNavigate();
    const { user } = useAuth();

    const [myMissingPets, setMyMissingPets] = useState([]);
    const [mySightings, setMySightings] = useState([]);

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

    // --- 1. FETCH DATA ---
    useEffect(() => {
        if (user) {
            const fetchData = async () => {
                try {
                    // 1. Fetch Pets
                    const petsRes = await fetch('http://localhost:5000/pets');
                    const petsData = await petsRes.json();
                    const missing = petsData.filter(p => p.ownerPhone === user.phone);
                    setMyMissingPets(missing);

                    // 2. Fetch Sightings
                    const sightingsRes = await fetch('http://localhost:5000/sightings');
                    const sightingsData = await sightingsRes.json();

                    // Filter sightings for my pets
                    const myPetIds = missing.map(p => String(p.id));
                    const relevantSightings = sightingsData.filter(s => {
                        const sightingPetId = s.petId ? String(s.petId) : String(s.id);
                        return myPetIds.includes(sightingPetId);
                    });
                    setMySightings(relevantSightings);

                } catch (err) { console.error(err); }
            };
            fetchData();
        }
    }, [user]);

    // --- HANDLER: Start Wizard Normally (Step 1) ---
    const handleStartWizard = (pet) => {
        setActiveWizardPet(pet);
        setStep(1);
        // Pre-fill User Data
        setReturnFormData({
            ownerName: user.name + ' ' + user.surname,
            ownerPhone: user.phone || '',
            ownerAFM: user.afm || '',
            foundDate: new Date().toISOString().split('T')[0],
            foundLocation: '',
            foundLat: 37.98, foundLng: 23.72,
            city: '', zipCode: ''
        });
    };

    // --- HANDLER: Start Wizard from Sighting (Jump to Step 4) ---
    const handleSightingClick = (sighting) => {
        // Find the pet object - check both petId and id depending on data structure
        const targetPetId = sighting.petId || sighting.id;
        const pet = myMissingPets.find(p => String(p.id) === String(targetPetId));

        if (!pet) return;

        setActiveWizardPet(pet);
        setStep(4); // <--- JUMP TO STEP 4

        // Pre-fill EVERYTHING from sighting
        setReturnFormData({
            ownerName: user.name + ' ' + user.surname,
            ownerPhone: user.phone || '',
            ownerAFM: user.afm || '',
            foundDate: sighting.dateReported ? sighting.dateReported.split('/').reverse().join('-') : new Date().toISOString().split('T')[0],
            foundLocation: sighting.foundLocation || sighting.location, // Support both
            foundLat: sighting.foundLat || sighting.lat || 37.98,
            foundLng: sighting.foundLng || sighting.lng || 23.72,
            city: '', zipCode: ''
        });
    };

    // --- SUBMIT ---
    const handleFinalSubmit = async () => {
        try {
            // Delete Pet
            await fetch(`http://localhost:5000/pets/${activeWizardPet.id}`, { method: 'DELETE' });

            // Delete Sighting if exists (cleanup)
            const relatedSighting = mySightings.find(s => s.petId === activeWizardPet.id);
            if (relatedSighting) {
                await fetch(`http://localhost:5000/sightings/${relatedSighting.id}`, { method: 'DELETE' });
            }

            setIsSuccess(true);
            setTimeout(() => { window.location.reload(); }, 3000);
        } catch (err) {
            console.error(err);
            alert("Σφάλμα σύνδεσης.");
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
                        <h2 style={{ color: '#2e7d32' }}>Ολοκληρώθηκε!</h2>
                        <p>Το ζώο αφαιρέθηκε από τη λίστα αγνοουμένων.</p>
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

                            {/* Progress Bar */}
                            <div className="wizard-progress" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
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
                                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: step >= s.num ? '#4CAF50' : '#e0e0e0', color: step >= s.num ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginBottom: '5px' }}>
                                            {s.icon}
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: step >= s.num ? '#2e7d32' : '#999' }}>{s.label}</span>
                                    </div>
                                ))}
                            </div>

                            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#2e7d32' }}>
                                {step === 1 && "Βήμα 1: Προσωπικά Στοιχεία"}
                                {step === 2 && "Βήμα 2: Αρχική Δήλωση"}
                                {step === 3 && "Βήμα 3: Λεπτομέρειες Εύρεσης"}
                                {step === 4 && "Βήμα 4: Επισκόπηση & Διαγραφή"}
                            </h2>

                            {/* STEPS 1, 2, 3 (Same as before) */}
                            {step === 1 && (
                                <div style={{ animation: 'fadeIn 0.5s' }}>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Ονοματεπώνυμο</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerName} readOnly /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Τηλέφωνο</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerPhone} readOnly /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>ΑΦΜ</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.ownerAFM} readOnly /></div>
                                </div>
                            )}

                            {step === 2 && (
                                <div style={{ animation: 'fadeIn 0.5s', display: 'flex', gap: '20px', background: '#f9f9f9', padding: '20px', borderRadius: '10px' }}>
                                    <img src={activeWizardPet.image} alt="pet" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} onError={e => e.target.style.display = 'none'} />
                                    <div>
                                        <h3 style={{ margin: 0 }}>{activeWizardPet.name}</h3>
                                        <p style={{ margin: '5px 0', color: '#666' }}>Δηλώθηκε: <strong>{activeWizardPet.date}</strong></p>
                                        <p style={{ margin: '5px 0', color: '#666' }}>Περιοχή: <strong>{activeWizardPet.location}</strong></p>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div style={{ animation: 'fadeIn 0.5s' }}>
                                    <div style={{ height: '300px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
                                        <MapContainer center={[returnFormData.foundLat, returnFormData.foundLng]} zoom={12} style={{ height: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            <LocationPicker onLocationSelect={(lat, lng, addr) => setReturnFormData({ ...returnFormData, foundLat: lat, foundLng: lng, foundLocation: addr })} initialPos={{ lat: returnFormData.foundLat, lng: returnFormData.foundLng }} />
                                        </MapContainer>
                                    </div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Ημερομηνία</label><input type="date" className="green-border-input" style={{ width: '100%' }} value={returnFormData.foundDate} onChange={e => setReturnFormData({ ...returnFormData, foundDate: e.target.value })} /></div>
                                    <div style={{ marginBottom: '15px' }}><label style={{ fontWeight: 'bold' }}>Τοποθεσία</label><input className="green-border-input" style={{ width: '100%' }} value={returnFormData.foundLocation} onChange={e => setReturnFormData({ ...returnFormData, foundLocation: e.target.value })} /></div>
                                </div>
                            )}

                            {/* Step 4: Review */}
                            {step === 4 && (
                                <div style={{ animation: 'fadeIn 0.5s', background: '#e8f5e9', padding: '25px', borderRadius: '10px' }}>
                                    <h3 style={{ marginTop: 0, color: '#2e7d32' }}>Σύνοψη</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                        <div><strong>Ζώο:</strong> {activeWizardPet.name}</div>
                                        <div><strong>Ιδιοκτήτης:</strong> {returnFormData.ownerName}</div>
                                        <div><strong>ΑΦΜ:</strong> {returnFormData.ownerAFM}</div>
                                        <div><strong>Ημερομηνία:</strong> {returnFormData.foundDate}</div>
                                        <div style={{ gridColumn: '1/-1' }}><strong>Τοποθεσία:</strong> {returnFormData.foundLocation}</div>
                                    </div>
                                    <hr style={{ borderColor: '#c8e6c9', margin: '15px 0' }} />
                                    <p style={{ fontSize: '0.9rem', color: '#555' }}>Πατώντας "Υποβολή", η αγγελία εξαφάνισης θα διαγραφεί οριστικά.</p>
                                </div>
                            )}

                            {/* Buttons */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                                {step > 1 && <button onClick={() => setStep(step - 1)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#eee' }}>Πίσω</button>}
                                {step === 1 && <button onClick={() => { setActiveWizardPet(null); setStep(1); }} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#f44336', color: 'white' }}>Ακύρωση</button>}
                                {step < 4 ?
                                    <button onClick={() => setStep(step + 1)} disabled={step === 3 && !returnFormData.foundLocation} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: (step === 3 && !returnFormData.foundLocation) ? '#ccc' : '#4CAF50', color: 'white', cursor: 'pointer' }}>Επόμενο</button>
                                    :
                                    <button onClick={handleFinalSubmit} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: '#2e7d32', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Υποβολή & Διαγραφή</button>
                                }
                            </div>
                        </div>

                    ) : (

                        /* === MAIN VIEW: TWO COLUMNS (PETS LEFT - SIGHTINGS RIGHT) === */
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', maxWidth: '1200px', margin: '0 auto' }}>

                            {/* LEFT: MY MISSING PETS */}
                            <div>
                                <h2 style={{ color: '#333', marginBottom: '20px', borderBottom: '2px solid #d32f2f', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <AlertTriangle color="#d32f2f" /> Τα Αγνοούμενα Ζώα μου
                                </h2>
                                {myMissingPets.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px', color: '#999' }}>Δεν υπάρχουν ενεργές δηλώσεις.</div>
                                ) : (
                                    <div style={{ display: 'grid', gap: '20px' }}>
                                        {myMissingPets.map(pet => (
                                            <div key={pet.id} style={{ display: 'flex', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', alignItems: 'center', gap: '20px', borderLeft: '5px solid #d32f2f' }}>
                                                <img src={pet.image} alt={pet.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '50%' }} onError={e => e.target.style.display = 'none'} />
                                                <div style={{ flex: 1 }}>
                                                    <h3 style={{ margin: '0 0 5px 0' }}>{pet.name}</h3>
                                                    <div style={{ color: '#666', fontSize: '0.9rem' }}><MapPin size={14} /> {pet.location}</div>
                                                    <div style={{ color: '#666', fontSize: '0.9rem' }}><Calendar size={14} /> {pet.date}</div>
                                                </div>
                                                <button onClick={() => handleStartWizard(pet)} style={{ background: '#f5f5f5', border: '1px solid #ddd', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem', color: '#333', fontWeight: '500' }}>
                                                    <Home size={16} style={{ display: 'inline', marginRight: '5px' }} /> Το βρήκα
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* RIGHT: SIGHTINGS MESSAGES */}
                            <div>
                                <h2 style={{ color: '#333', marginBottom: '20px', borderBottom: '2px solid #FF9800', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <MessageCircle color="#FF9800" /> Αναφορές Εύρεσης
                                </h2>
                                {mySightings.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px', color: '#999', border: '1px dashed #ccc' }}>
                                        Κανένα μήνυμα.
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gap: '15px' }}>
                                        {mySightings.map(sighting => (
                                            <div key={sighting.id} onClick={() => handleSightingClick(sighting)} style={{ background: '#fff8e1', border: '1px solid #ffe0b2', borderLeft: '5px solid #FF9800', borderRadius: '8px', padding: '15px', cursor: 'pointer', transition: 'transform 0.2s' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#E65100', textTransform: 'uppercase', marginBottom: '5px' }}>ΤΟ ΖΩΟ ΒΡΕΘΗΚΕ!</div>
                                                <div style={{ fontWeight: 'bold', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <AlertTriangle size={16} /> {sighting.petName || sighting.name}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '5px' }}>
                                                    <User size={14} style={{ display: 'inline' }} /> {sighting.reporterFirstName || 'Άγνωστος'} {sighting.reporterLastName || ''}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '5px' }}>
                                                    <Phone size={14} style={{ display: 'inline' }} /> {sighting.reporterPhone || 'N/A'}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#1976D2', marginTop: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                                    Παραλαβή & Διαγραφή <ArrowRight size={14} style={{ marginLeft: '5px' }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>
                    )}

                </div>
            </div>
            <Footer />
        </div>
    );
};

export default OwnerFormsPage;