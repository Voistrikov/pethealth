import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import missingPetHeroImage from '../assets/missing_pets_hero.png';
import { Search, MapPin, Phone, Plus, AlertTriangle, CheckCircle, Check, ArrowLeft, Upload, Calendar, User, Map as MapIcon, FileText, HelpCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { useAuth } from '../components/AuthContext';
import '../styles/HomePages.css';
import '../styles/MissingPetsPage.css';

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
                    let address = "Άγνωστη τοποθεσία";
                    if (data && data.display_name) {
                        address = data.display_name.split(',').slice(0, 2).join(',');
                    }
                    onLocationSelect(lat, lng, address);
                });
        }
    });
    return initialPos && initialPos.lat ? <Marker position={[initialPos.lat, initialPos.lng]} /> : null;
};

const MissingPetsPage = () => {
    const location = useLocation();
    const { user } = useAuth();

    // Scroll to top on page load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // --- STATE ---
    const [pets, setPets] = useState([]);
    const [filteredPets, setFilteredPets] = useState([]);
    const [viewMode, setViewMode] = useState('missing');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const [selectedPet, setSelectedPet] = useState(null);

    // Auto-scroll to top when a pet ad is opened
    useEffect(() => {
        if (selectedPet) {
            window.scrollTo(0, 0);
        }
    }, [selectedPet]);

    // Filters
    const [microchipSearch, setMicrochipSearch] = useState('');
    const [filters, setFilters] = useState({ name: '', location: '', species: '', age: '', gender: '' });

    // --- WIZARD STATE (ΓΙΑ ΝΕΑ ΑΓΓΕΛΙΑ) ---
    const [isReporting, setIsReporting] = useState(false);
    const [step, setStep] = useState(1);
    const [reportSuccess, setReportSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: '', species: 'dog', breed: '', microchip: '', location: '', ownerPhone: '', image: '', status: '',
        lat: null, lng: null, size: '', gender: '', color: '', age: '', hair: '', date: new Date().toISOString().split('T')[0]
    });

    // --- FOUND WIZARD STATE (ΔΗΛΩΣΗ ΕΥΡΕΣΗΣ) ---
    const [isFoundWizardOpen, setIsFoundWizardOpen] = useState(false);
    const [foundStep, setFoundStep] = useState(1);
    const [isSuccess, setIsSuccess] = useState(false);
    const [foundReportData, setFoundReportData] = useState({
        reporterFirstName: '',
        reporterLastName: '',
        reporterPhone: '',
        reporterEmail: '',
        reporterAFM: '',
        foundLocation: '',
        foundLat: null,
        foundLng: null,
        comments: ''
    });

    // --- FETCH DATA ---
    useEffect(() => {
        fetch('http://localhost:5000/pets')
            .then(res => res.json())
            .then(data => {
                const processed = data.map(pet => ({
                    ...pet,
                    lat: pet.lat || 37.90 + (Math.random() * 0.2),
                    lng: pet.lng || 23.70 + (Math.random() * 0.2)
                }));
                setPets(processed);
                setFilteredPets(processed);
            });

        if (location.state?.isReportMode && location.state?.petData) {
            setIsReporting(true);
            setStep(2);
            setFormData(prev => ({ ...prev, ...location.state.petData }));
        }
    }, [location.state]);

    // --- Breadcrumb Reset Logic ---
    useEffect(() => {
        if (location.pathname === '/missing-pets' && !location.state) {
            setSelectedPet(null);
            setIsReporting(false);
            setIsFoundWizardOpen(false);
        }
    }, [location]);

    // --- AUTO-FILL USER DATA ---
    useEffect(() => {
        if (user && isFoundWizardOpen) {
            const fName = user.name || user.firstName || '';
            const lName = user.surname || user.lastName || '';

            setFoundReportData(prev => ({
                ...prev,
                reporterFirstName: fName,
                reporterLastName: lName,
                reporterPhone: user.phone || user.mobilePhone || '',
                reporterEmail: user.email || '',
                reporterAFM: user.afm || ''
            }));
        }
    }, [user, isFoundWizardOpen]);

    // --- HELPERS ---
    const displayedPets = filteredPets.filter(pet => pet.status === viewMode);
    const currentItems = displayedPets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(displayedPets.length / itemsPerPage);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setFormData({ ...formData, image: reader.result });
            reader.readAsDataURL(file);
        }
    };


    const checkDuplicate = () => {
        return pets.some(p =>
            p.status === 'missing' && (
                (p.microchip && formData.microchip && p.microchip === formData.microchip) ||
                (p.name && formData.name && p.name.trim().toLowerCase() === formData.name.trim().toLowerCase() &&
                    p.ownerPhone && formData.ownerPhone && p.ownerPhone === formData.ownerPhone)
            )
        );
    };
    const isDuplicate = checkDuplicate();

    const handleSubmit = () => {
        if (checkDuplicate()) return;

        const finalPet = { ...formData, lat: formData.lat || 37.98, lng: formData.lng || 23.72, id: Date.now().toString() };
        fetch('http://localhost:5000/pets', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalPet)
        }).then(res => res.json()).then(saved => {
            setPets([saved, ...pets]); setFilteredPets([saved, ...pets]); setViewMode(saved.status);
            setReportSuccess(true);
            setTimeout(() => {
                setReportSuccess(false);
                setIsReporting(false);
                setStep(1);
                setFormData({ name: '', species: 'dog', breed: '', microchip: '', location: '', ownerPhone: '', image: '', status: '', lat: null, lng: null, size: '', gender: '', color: '', age: '', hair: '', date: '' });
            }, 2000);
        });
    };

    const handleFoundSubmit = () => {
        const report = {
            id: Date.now().toString(),
            type: 'found_report',
            petId: selectedPet.id,
            petName: selectedPet.name,
            ownerPhone: selectedPet.ownerPhone,
            ...foundReportData,
            dateReported: new Date().toLocaleDateString('el-GR')
        };

        fetch('http://localhost:5000/sightings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(report)
        })
            .then(res => {
                if (res.ok) {
                    setIsSuccess(true);
                    setTimeout(() => {
                        setIsSuccess(false);
                        setIsFoundWizardOpen(false);
                        setFoundStep(1);
                        setSelectedPet(null);
                        setFoundReportData({ reporterFirstName: '', reporterLastName: '', reporterPhone: '', reporterEmail: '', reporterAFM: '', foundLocation: '', foundLat: null, foundLng: null, comments: '' });
                        setViewMode('missing'); // Go to missing list to see update
                    }, 3000);
                }
            })
            .catch(err => console.error(err));
    };

    // --- FILTER LOGIC ---
    const handleFilterSearch = () => {
        let results = pets;
        if (filters.name) results = results.filter(p => p.name && p.name.toLowerCase().includes(filters.name.toLowerCase()));
        if (filters.location) results = results.filter(p => p.location && p.location.toLowerCase().includes(filters.location.toLowerCase()));
        if (filters.species && filters.species !== '') results = results.filter(p => p.species === filters.species);

        if (filters.gender && filters.gender !== '') {
            const selected = filters.gender;
            results = results.filter(p => {
                const g = (p.gender || '').toLowerCase();
                if (selected === 'Αρσενικό') return g === 'male' || g === 'αρσενικό';
                if (selected === 'Θηλυκό') return g === 'female' || g === 'θηλυκό';
                return false;
            });
        }

        if (filters.age) results = results.filter(p => p.age && p.age.includes(filters.age));

        setFilteredPets(results);
        setCurrentPage(1);
    };

    const isFoundStep1Valid = () => {
        return (foundReportData.reporterFirstName || '').trim() !== '' &&
            (foundReportData.reporterLastName || '').trim() !== '' &&
            (foundReportData.reporterPhone || '').trim() !== '' &&
            (foundReportData.reporterAFM || '').trim() !== '';
    };

    // --- BREADCRUMBS ---
    const getBreadcrumbs = () => {
        const crumbs = [{ name: "Αρχική", url: "/" }, { name: "Αγνοούμενα Κατοικίδια", url: "/missing-pets" }];

        if (isReporting) {
            crumbs.push({ name: "Νέα Αναφορά", url: null });
        } else if (selectedPet) {
            crumbs.push({ name: selectedPet.name, url: null });
            if (isFoundWizardOpen) {
                crumbs.push({ name: "Δήλωση Εύρεσης", url: null });
            }
        }
        return crumbs;
    };

    // --- RENDER ---
    return (
        <div className="landing-container">
            <Header />
            <Breadcrumb paths={getBreadcrumbs()} />

            {/* --- HERO SECTION --- */}
            {!isReporting && !isFoundWizardOpen && !selectedPet && (
                <div className="landing-hero-container" style={{ marginBottom: '0' }}>
                    <div className="landing-hero-image" style={{ backgroundImage: `url(${missingPetHeroImage})` }}></div>
                    <div className="landing-hero-content">
                        {/* Τίτλος */}
                        <h1 className="hero-title" style={{ marginBottom: '20px' }}>
                            <span className="text-green">Εντόπισε το χαμένο σου κατοικίδιο,</span>
                            <br />
                            <span className="text-dark">με τη βοήθεια όλων μας.</span>
                        </h1>
                        {/* Υπότιτλος & CTA */}
                        <div className="hero-cta-group" style={{ marginLeft: '-300px' }}>
                            <p className="cta-subtitle">
                                Έχασες ή βρήκες κάποιο ζωάκι;
                            </p>
                            <button className="landing-signup-btn" onClick={() => setIsReporting(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 25px', fontWeight: 'bold' }}>
                                <Plus size={20} strokeWidth={3} /> Νέα Αναφορά
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main className="main-content missing-pets-content" style={{ marginTop: '-2rem' }}>

                {/* === 1. REPORT WIZARD (ΝΕΑ ΑΓΓΕΛΙΑ - ΒΕΛΤΙΩΜΕΝΟ) === */}
                {isReporting && (
                    <div className="wizard-container" style={{ maxWidth: '800px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '35px', color: '#2c3e50', fontSize: '1.8rem', fontWeight: 'bold' }}>Αναφορά Απώλειας / Εύρεσης</h2>

                        {/* Progress Bar με Εικονίδια και Κείμενο */}
                        <div className="wizard-progress" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
                            {[
                                { num: 1, icon: <HelpCircle size={18} />, label: 'Κατηγορία Αναφοράς' },
                                { num: 2, icon: <FileText size={18} />, label: 'Στοιχεία Ζώου' },
                                { num: 3, icon: <MapIcon size={18} />, label: 'Τοποθεσία & Επικοινωνία' },
                                { num: 4, icon: <Check size={18} />, label: 'Έλεγχος & Καταχώρηση' }
                            ].map(s => (
                                <div key={s.num} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: step >= s.num ? '#2196F3' : '#e0e0e0', color: step >= s.num ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{s.icon}</div>
                                    <span style={{ fontSize: '0.75rem', marginTop: '5px', color: step >= s.num ? '#2196F3' : '#999', textAlign: 'center', maxWidth: '80px', lineHeight: '1.2' }}>{s.label}</span>
                                </div>
                            ))}
                            <div style={{ position: 'absolute', top: '17px', left: 0, right: 0, height: '2px', background: '#e0e0e0', zIndex: 1 }}><div style={{ width: `${((step - 1) / 3) * 100}%`, height: '100%', background: '#2196F3', transition: 'all 0.3s' }}></div></div>
                        </div>

                        {/* Τίτλος Βήματος */}
                        <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#1976D2' }}>
                            {step === 1 && "Βήμα 1: Κατηγορία Αναφοράς"}
                            {step === 2 && "Βήμα 2: Στοιχεία Ζώου"}
                            {step === 3 && "Βήμα 3: Τοποθεσία & Επικοινωνία"}
                            {step === 4 && "Βήμα 4: Έλεγχος & Καταχώρηση"}
                        </h2>

                        {/* Περιεχόμενο Βημάτων */}
                        {step === 1 && (
                            <div style={{ animation: 'fadeIn 0.5s' }}>
                                <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>Επιλέξτε την κατηγορία της αναφοράς σας.</p>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div onClick={() => setFormData({ ...formData, status: 'missing' })} style={{ flex: 1, padding: '40px', background: formData.status === 'missing' ? '#ffebee' : '#fff', border: formData.status === 'missing' ? '2px solid #d32f2f' : '2px solid #ddd', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', transform: formData.status === 'missing' ? 'scale(1.02)' : 'scale(1)' }}>
                                        <AlertTriangle size={48} color="#d32f2f" style={{ marginBottom: '10px' }} />
                                        <h3 style={{ color: '#d32f2f' }}>Έχασα Ζώο</h3>
                                        <p style={{ fontSize: '0.9rem', color: '#666' }}>Δηλώστε την απώλεια του κατοικιδίου σας.</p>
                                    </div>
                                    <div onClick={() => setFormData({ ...formData, status: 'found' })} style={{ flex: 1, padding: '40px', background: formData.status === 'found' ? '#FFF3E0' : '#fff', border: formData.status === 'found' ? '2px solid #FF9800' : '2px solid #ddd', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', transform: formData.status === 'found' ? 'scale(1.02)' : 'scale(1)' }}>
                                        <CheckCircle size={48} color="#FF9800" style={{ marginBottom: '10px' }} />
                                        <h3 style={{ color: '#FF9800' }}>Βρήκα Ζώο</h3>
                                        <p style={{ fontSize: '0.9rem', color: '#666' }}>Δηλώστε ένα αδέσποτο που εντοπίσατε.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', animation: 'fadeIn 0.5s' }}>
                                <div style={{ gridColumn: '1/-1' }}><label style={{ fontWeight: 'bold' }}>Όνομα (αν γνωρίζετε)</label><input className="green-border-input" style={{ width: '100%' }} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} /></div>
                                <div><label style={{ fontWeight: 'bold' }}>Είδος *</label><select className="green-border-input" style={{ width: '100%' }} value={formData.species} onChange={e => setFormData({ ...formData, species: e.target.value })}><option value="dog">Σκύλος</option><option value="cat">Γάτα</option><option value="other">Άλλο</option></select></div>
                                <div><label style={{ fontWeight: 'bold' }}>Ράτσα</label><input className="green-border-input" style={{ width: '100%' }} value={formData.breed} onChange={e => setFormData({ ...formData, breed: e.target.value })} /></div>
                                <div><label style={{ fontWeight: 'bold' }}>Ηλικία</label><input className="green-border-input" style={{ width: '100%' }} placeholder="π.χ. 2 ετών" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} /></div>
                                <div><label style={{ fontWeight: 'bold' }}>Φύλο</label><select className="green-border-input" style={{ width: '100%' }} value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}><option value="">Επιλογή</option><option>Αρσενικό</option><option>Θηλυκό</option></select></div>
                                <div><label style={{ fontWeight: 'bold' }}>Χρώμα</label><input className="green-border-input" style={{ width: '100%' }} placeholder="π.χ. Μαύρο" value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} /></div>
                                <div><label style={{ fontWeight: 'bold' }}>Μέγεθος</label><select className="green-border-input" style={{ width: '100%' }} value={formData.size} onChange={e => setFormData({ ...formData, size: e.target.value })}><option value="">Επιλογή</option><option>Μικρό (&lt;10kg)</option><option>Μεσαίο (10-25kg)</option><option>Μεγάλο (&gt;25kg)</option></select></div>
                                <div><label style={{ fontWeight: 'bold' }}>Τρίχωμα</label><input className="green-border-input" style={{ width: '100%' }} placeholder="π.χ. Κοντό" value={formData.hair} onChange={e => setFormData({ ...formData, hair: e.target.value })} /></div>
                                <div><label style={{ fontWeight: 'bold' }}>Ημερομηνία</label><input className="green-border-input" style={{ width: '100%' }} type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} /></div>
                                <div style={{ gridColumn: '1/-1', border: '2px dashed #ccc', padding: '20px', textAlign: 'center', borderRadius: '8px', background: '#fafafa' }}>
                                    <label style={{ cursor: 'pointer', display: 'block' }}>
                                        <Upload size={30} style={{ marginBottom: '10px', color: '#2196F3' }} />
                                        <div style={{ fontWeight: 'bold', color: '#555' }}>Ανεβάστε Φωτογραφία</div>
                                        <input type="file" onChange={handleImageUpload} style={{ display: 'none' }} />
                                    </label>
                                    {formData.image && <p style={{ color: 'green', marginTop: '5px', fontWeight: 'bold' }}><CheckCircle size={16} style={{ verticalAlign: 'middle' }} /> Η εικόνα φορτώθηκε!</p>}
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div style={{ animation: 'fadeIn 0.5s' }}>
                                <div style={{ marginBottom: '15px', color: '#666' }}>Κάντε κλικ στο χάρτη για να ορίσετε το σημείο:</div>
                                <div style={{ height: '300px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
                                    <MapContainer center={[37.98, 23.72]} zoom={10} style={{ height: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <LocationPicker onLocationSelect={(lat, lng, loc) => setFormData({ ...formData, lat, lng, location: loc })} initialPos={{ lat: formData.lat, lng: formData.lng }} />
                                    </MapContainer>
                                </div>
                                <label style={{ fontWeight: 'bold' }}>Διεύθυνση / Περιοχή</label>
                                <input className="green-border-input" style={{ width: '100%' }} placeholder="Διεύθυνση (επιλέξτε στο χάρτη)" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                                <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ fontWeight: 'bold' }}>Microchip (Αν υπάρχει)</label>
                                        <input className="green-border-input" style={{ width: '100%' }} placeholder="Αριθμός Microchip" value={formData.microchip} onChange={e => setFormData({ ...formData, microchip: e.target.value })} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ fontWeight: 'bold' }}>Τηλέφωνο Επικοινωνίας</label>
                                        <input className="green-border-input" style={{ width: '100%' }} placeholder="Το τηλέφωνό σας" value={formData.ownerPhone} onChange={e => setFormData({ ...formData, ownerPhone: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div style={{ background: '#f5f9ff', padding: '25px', borderRadius: '10px', animation: 'fadeIn 0.5s', border: '1px solid #e3f2fd' }}>
                                <h3 style={{ marginTop: 0, color: '#1976D2', borderBottom: '1px solid #bbdefb', paddingBottom: '10px' }}>Επιβεβαίωση Στοιχείων</h3>

                                {isDuplicate && (
                                    <div style={{ padding: '15px', background: '#ffebee', color: '#d32f2f', borderRadius: '8px', marginBottom: '20px', border: '1px solid #ef5350', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <AlertTriangle size={24} />
                                        <div>
                                            <strong>Το ζώο αυτό έχει ήδη δηλωθεί ως αγνοούμενο!</strong><br />
                                            Παρακαλούμε ελέγξτε τη λίστα αγνοουμένων πριν προχωρήσετε. Δεν επιτρέπεται η διπλή καταχώρηση.
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '15px', marginTop: '15px', opacity: isDuplicate ? 0.6 : 1 }}>
                                    <div style={{ fontWeight: 'bold', color: '#555' }}>Τύπος Αναφοράς:</div>
                                    <div style={{ fontWeight: 'bold', color: formData.status === 'missing' ? '#d32f2f' : '#FF9800' }}>{formData.status === 'missing' ? 'ΑΠΩΛΕΙΑ' : 'ΕΥΡΕΣΗ'}</div>

                                    <div style={{ fontWeight: 'bold', color: '#555' }}>Όνομα:</div>
                                    <div>{formData.name || "-"}</div>

                                    <div style={{ fontWeight: 'bold', color: '#555' }}>Περιοχή:</div>
                                    <div>{formData.location}</div>

                                    <div style={{ fontWeight: 'bold', color: '#555' }}>Τηλέφωνο:</div>
                                    <div>{formData.ownerPhone || "-"}</div>
                                </div>
                                {formData.image && (
                                    <div style={{ marginTop: '20px', textAlign: 'center', opacity: isDuplicate ? 0.6 : 1 }}>
                                        <img src={formData.image} alt="preview" style={{ maxWidth: '200px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }} />
                                    </div>
                                )}
                            </div>
                        )}

                        {step === 5 && (
                            <div style={{ textAlign: 'center', padding: '40px', animation: 'fadeIn 0.5s' }}>
                                {/* REMOVED */}
                            </div>
                        )}

                        {/* Κουμπιά Πλοήγησης (Hide on Success) */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                            {step > 1 && !reportSuccess && <button onClick={() => setStep(step - 1)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#f5f5f5', color: '#333' }}>Πίσω</button>}

                            {step === 1 && <button onClick={() => setIsReporting(false)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#ffebee', color: '#d32f2f' }}>Ακύρωση</button>}

                            {reportSuccess ? (
                                <div style={{ flex: 1, textAlign: 'right', color: '#4CAF50', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
                                    <CheckCircle size={24} /> Η αναφορά καταχωρήθηκε!
                                </div>
                            ) : (
                                <>
                                    {step < 4 ?
                                        <button onClick={() => setStep(step + 1)} disabled={step === 1 && !formData.status} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: step === 1 && !formData.status ? '#ccc' : '#2196F3', color: 'white', cursor: 'pointer' }}>Επόμενο</button>
                                        :
                                        <button
                                            onClick={handleSubmit}
                                            disabled={isDuplicate}
                                            style={{
                                                padding: '10px 20px',
                                                borderRadius: '5px',
                                                border: 'none',
                                                background: isDuplicate ? '#ccc' : '#4CAF50',
                                                color: 'white',
                                                cursor: isDuplicate ? 'not-allowed' : 'pointer',
                                                fontWeight: 'bold',
                                                boxShadow: isDuplicate ? 'none' : '0 2px 5px rgba(0,0,0,0.2)'
                                            }}>
                                            Ολοκλήρωση Καταχώρησης
                                        </button>
                                    }
                                </>
                            )}
                        </div>

                    </div>
                )
                }

                {/* === 2. FOUND WIZARD (ΕΙΔΙΚΟ ΓΙΑ ΔΗΛΩΣΗ ΕΥΡΕΣΗΣ) === */}
                {
                    selectedPet && isFoundWizardOpen && (
                        <div className="wizard-container" style={{ maxWidth: '800px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px' }}>

                            {/* Progress Bar (ORANGE) με ΣΩΣΤΕΣ ΟΝΟΜΑΣΙΕΣ */}
                            <div className="wizard-progress" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
                                {[
                                    { num: 1, icon: <User size={18} />, label: 'Προσωπικά' }, // Τίτλος 1
                                    { num: 2, icon: <FileText size={18} />, label: 'Στοιχεία Ζώου' }, // Τίτλος 2
                                    { num: 3, icon: <MapIcon size={18} />, label: 'Χάρτης' }, // Τίτλος 3
                                    { num: 4, icon: <Check size={18} />, label: 'Επισκόπηση' } // Τίτλος 4
                                ].map(s => (
                                    <div key={s.num} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: foundStep >= s.num ? '#FF9800' : '#e0e0e0', color: foundStep >= s.num ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{s.icon}</div>
                                        <span style={{ fontSize: '0.75rem', marginTop: '5px', color: foundStep >= s.num ? '#FF9800' : '#999', textAlign: 'center', maxWidth: '80px', lineHeight: '1.2' }}>{s.label}</span>
                                    </div>
                                ))}
                                <div style={{ position: 'absolute', top: '17px', left: 0, right: 0, height: '2px', background: '#e0e0e0', zIndex: 1 }}><div style={{ width: `${((foundStep - 1) / 3) * 100}%`, height: '100%', background: '#FF9800', transition: 'all 0.3s' }}></div></div>
                            </div>

                            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#F57C00' }}>
                                {foundStep === 1 && "Βήμα 1: Προσωπικά Πληροφορίες"}
                                {foundStep === 2 && "Βήμα 2: Πληροφορίες Ζώου"}
                                {foundStep === 3 && "Βήμα 3: Χάρτης & Τοποθεσία"}
                                {foundStep === 4 && "Βήμα 4: Επισκόπηση & Υποβολή"}
                            </h2>

                            {isSuccess ? (
                                <div style={{ textAlign: 'center', padding: '40px', animation: 'fadeIn 0.5s' }}>
                                    <div style={{ width: '80px', height: '80px', background: '#4CAF50', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                        <Check size={50} color="white" />
                                    </div>
                                    <h3 style={{ color: '#2e7d32' }}>Η δήλωση καταχωρήθηκε επιτυχώς!</h3>
                                    <p>Ο ιδιοκτήτης θα ειδοποιηθεί άμεσα.</p>
                                    <p style={{ fontSize: '0.9rem', color: '#999', marginTop: '20px' }}>Επιστροφή στη λίστα...</p>
                                </div>
                            ) : (
                                <>

                                    {/* Step 1: Προσωπικά Στοιχεία */}
                                    {foundStep === 1 && (
                                        <div style={{ animation: 'fadeIn 0.5s' }}>
                                            <h3 style={{ borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>Στοιχεία Ευρέτη</h3>
                                            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '20px' }}>Τα στοιχεία σας συμπληρώνονται αυτόματα αν είστε συνδεδεμένος. Παρακαλώ συμπληρώστε τα κενά πεδία.</p>
                                            <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: '1fr 1fr' }}>
                                                <div><label style={{ fontWeight: 'bold' }}>Όνομα *</label><input className="green-border-input" style={{ width: '100%' }} value={foundReportData.reporterFirstName} onChange={e => setFoundReportData({ ...foundReportData, reporterFirstName: e.target.value })} /></div>
                                                <div><label style={{ fontWeight: 'bold' }}>Επώνυμο *</label><input className="green-border-input" style={{ width: '100%' }} value={foundReportData.reporterLastName} onChange={e => setFoundReportData({ ...foundReportData, reporterLastName: e.target.value })} /></div>
                                                <div style={{ gridColumn: '1 / -1' }}><label style={{ fontWeight: 'bold' }}>Τηλέφωνο *</label><input className="green-border-input" style={{ width: '100%' }} value={foundReportData.reporterPhone} onChange={e => setFoundReportData({ ...foundReportData, reporterPhone: e.target.value })} /></div>
                                                <div style={{ gridColumn: '1 / -1' }}><label style={{ fontWeight: 'bold' }}>ΑΦΜ *</label><input className="green-border-input" style={{ width: '100%' }} value={foundReportData.reporterAFM} onChange={e => setFoundReportData({ ...foundReportData, reporterAFM: e.target.value })} /></div>
                                                <div style={{ gridColumn: '1 / -1' }}><label style={{ fontWeight: 'bold' }}>Email (Προαιρετικό)</label><input className="green-border-input" style={{ width: '100%' }} value={foundReportData.reporterEmail} onChange={e => setFoundReportData({ ...foundReportData, reporterEmail: e.target.value })} /></div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 2: Πληροφορίες Ζώου */}
                                    {foundStep === 2 && (
                                        <div style={{ animation: 'fadeIn 0.5s' }}>
                                            <h3 style={{ borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>Επιβεβαίωση Ζώου</h3>
                                            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '15px' }}>Βεβαιωθείτε ότι τα στοιχεία του ζώου που βρήκατε ταιριάζουν με την παρακάτω περιγραφή:</p>
                                            <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '10px', display: 'flex', gap: '20px', flexWrap: 'wrap', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                                <img src={selectedPet.image || 'placeholder.jpg'} alt={selectedPet.name} style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '10px' }} onError={e => e.target.style.display = 'none'} />
                                                <div style={{ flex: 1, minWidth: '200px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', fontSize: '0.95rem' }}>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Όνομα:</span> <br />{selectedPet.name}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Είδος:</span> <br />{selectedPet.species === 'dog' ? 'Σκύλος' : selectedPet.species === 'cat' ? 'Γάτα' : selectedPet.species}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Ράτσα:</span> <br />{selectedPet.breed || '-'}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Φύλο:</span> <br />{selectedPet.gender || '-'}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Χρώμα:</span> <br />{selectedPet.color || '-'}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Μέγεθος:</span> <br />{selectedPet.size || '-'}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Τρίχωμα:</span> <br />{selectedPet.hair || '-'}</div>
                                                    <div><span style={{ fontWeight: 'bold', color: '#555' }}>Microchip:</span> <br />{selectedPet.microchip || '-'}</div>
                                                    <div style={{ gridColumn: '1/-1' }}><span style={{ fontWeight: 'bold', color: '#555' }}>Περιοχή Απώλειας:</span> <br />{selectedPet.location || '-'}</div>
                                                    <div style={{ gridColumn: '1/-1' }}><span style={{ fontWeight: 'bold', color: '#555' }}>Ημερομηνία Απώλειας:</span> <br />{selectedPet.date || '-'}</div>
                                                </div>
                                            </div>
                                            <div style={{ marginTop: '20px' }}>
                                                <label style={{ fontWeight: 'bold' }}>Σχόλια / Κατάσταση Ζώου</label>
                                                <textarea className="green-border-input" rows="3" style={{ width: '100%' }} placeholder="Π.χ. Το βρήκα φοβισμένο αλλά υγιές..." value={foundReportData.comments} onChange={e => setFoundReportData({ ...foundReportData, comments: e.target.value })} />
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 3: Χάρτης */}
                                    {foundStep === 3 && (
                                        <div style={{ animation: 'fadeIn 0.5s' }}>
                                            <h3 style={{ borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>Τοποθεσία Εύρεσης</h3>
                                            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '10px' }}>Κάντε κλικ στο χάρτη στο σημείο που βρέθηκε το ζώο.</p>
                                            <div style={{ height: '300px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
                                                <MapContainer center={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]} zoom={12} style={{ height: '100%' }}>
                                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                                    <LocationPicker
                                                        onLocationSelect={(lat, lng, loc) => setFoundReportData({ ...foundReportData, foundLat: lat, foundLng: lng, foundLocation: loc })}
                                                        initialPos={{ lat: foundReportData.foundLat, lng: foundReportData.foundLng }}
                                                    />
                                                </MapContainer>
                                            </div>
                                            <input className="green-border-input" style={{ width: '100%' }} value={foundReportData.foundLocation} readOnly placeholder="Η διεύθυνση θα εμφανιστεί εδώ..." />
                                        </div>
                                    )}

                                    {/* Step 4: Επισκόπηση */}
                                    {foundStep === 4 && (
                                        <div style={{ animation: 'fadeIn 0.5s' }}>
                                            <h3 style={{ borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>Επισκόπηση & Υποβολή</h3>
                                            <div style={{ background: '#FFF3E0', padding: '20px', borderRadius: '10px', marginTop: '20px' }}>
                                                <p><strong>Δηλώνετε ότι βρέθηκε το ζώο:</strong> {selectedPet.name}</p>
                                                <p><strong>Από τον/την:</strong> {foundReportData.reporterFirstName} {foundReportData.reporterLastName}</p>
                                                <p><strong>Τηλέφωνο:</strong> {foundReportData.reporterPhone}</p>
                                                <p><strong>ΑΦΜ:</strong> {foundReportData.reporterAFM}</p>
                                                <p><strong>Τοποθεσία:</strong> {foundReportData.foundLocation}</p>
                                                <p><strong>Σχόλια:</strong> {foundReportData.comments || '-'}</p>
                                            </div>
                                            <p style={{ marginTop: '15px', fontSize: '0.9rem', color: '#555' }}>Πατώντας "Ολοκλήρωση", θα ειδοποιηθεί ο ιδιοκτήτης του ζώου και η πλατφόρμα PetHealth.</p>
                                        </div>
                                    )}

                                    {/* Buttons (Orange Theme) */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                                        {foundStep > 1 && <button onClick={() => setFoundStep(foundStep - 1)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#eee' }}>Πίσω</button>}
                                        {foundStep === 1 && <button onClick={() => setIsFoundWizardOpen(false)} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', background: '#f44336', color: 'white' }}>Ακύρωση</button>}

                                        {foundStep < 4 ?
                                            <button
                                                onClick={() => setFoundStep(foundStep + 1)}
                                                disabled={foundStep === 1 && !isFoundStep1Valid()}
                                                style={{
                                                    padding: '10px 20px',
                                                    borderRadius: '5px',
                                                    border: 'none',
                                                    background: (foundStep === 1 && !isFoundStep1Valid()) ? '#ccc' : '#FF9800',
                                                    color: 'white',
                                                    cursor: (foundStep === 1 && !isFoundStep1Valid()) ? 'not-allowed' : 'pointer'
                                                }}>
                                                Επόμενο
                                            </button>
                                            :
                                            <button onClick={handleFoundSubmit} style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', background: '#F57C00', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Ολοκλήρωση</button>
                                        }
                                    </div>
                                </>
                            )}
                        </div>
                    )
                }

                {/* === 3. LIST VIEW & DETAILS === */}
                {
                    !isReporting && !isFoundWizardOpen && (
                        <>
                            {!selectedPet && (
                                <>
                                    {/* Action Bar */}
                                    <div className="action-bar-container" style={{ display: 'flex', justifyContent: 'center', padding: '10px', marginBottom: '35px' }}>
                                        <div style={{ display: 'flex', gap: '20px' }}>
                                            <button onClick={() => { setViewMode('missing'); setCurrentPage(1); }} style={{ padding: '15px 35px', fontSize: '1.2rem', borderRadius: '40px', border: 'none', background: viewMode === 'missing' ? '#d32f2f' : '#f5f5f5', color: viewMode === 'missing' ? 'white' : '#555', cursor: 'pointer', fontWeight: 'bold', display: 'flex', gap: '10px', alignItems: 'center', boxShadow: viewMode === 'missing' ? '0 4px 15px rgba(211, 47, 47, 0.4)' : 'none', transition: 'all 0.3s ease' }}><AlertTriangle size={22} /> Δηλώσεις Απώλειας</button>
                                            <button onClick={() => { setViewMode('found'); setCurrentPage(1); }} style={{ padding: '15px 35px', fontSize: '1.2rem', borderRadius: '40px', border: 'none', background: viewMode === 'found' ? '#FF9800' : '#f5f5f5', color: viewMode === 'found' ? 'white' : '#555', cursor: 'pointer', fontWeight: 'bold', display: 'flex', gap: '10px', alignItems: 'center', boxShadow: viewMode === 'found' ? '0 4px 15px rgba(255, 152, 0, 0.4)' : 'none', transition: 'all 0.3s ease' }}><CheckCircle size={22} /> Αναφορές Εντοπισμού </button>
                                        </div>
                                    </div>

                                    {/* Search & Grid */}
                                    <div className="search-section-wrapper" style={{ gap: '25px', marginBottom: '40px' }}>
                                        <div className="search-box microchip-box" style={{ background: 'white', borderRadius: '15px', padding: '25px', boxShadow: '0 8px 20px rgba(0,0,0,0.04)', border: '1px solid #f0f0f0' }}>
                                            <h3 style={{ fontSize: '1.3rem', color: '#2c3e50', marginBottom: '20px', borderBottom: '2px solid #87CEEB', paddingBottom: '10px', display: 'block' }}>Αναζήτηση Microchip</h3>
                                            <div className="input-group" style={{ position: 'relative', marginTop: '10px', display: 'block' }}>
                                                <input
                                                    className="green-border-input"
                                                    placeholder="Πληκτρολογήστε Αριθμό..."
                                                    value={microchipSearch}
                                                    onChange={e => setMicrochipSearch(e.target.value)}
                                                    style={{ border: '1px solid #e0e0e0', padding: '10px 14px', borderRadius: '10px', fontSize: '0.95rem', backgroundColor: '#f8f9fa', transition: 'all 0.3s ease', outline: 'none', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)', width: '100%', boxSizing: 'border-box' }}
                                                    onFocus={e => e.target.style.borderColor = '#87CEEB'}
                                                    onBlur={e => e.target.style.borderColor = '#e0e0e0'}
                                                />
                                                <button
                                                    className="search-btn"
                                                    onClick={() => { setFilteredPets(pets.filter(p => p.microchip.includes(microchipSearch))); setCurrentPage(1); }}
                                                    style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', marginTop: '0', borderRadius: '8px', padding: '8px 12px', background: '#FF9800', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                                    <Search size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="search-box filters-box" style={{ background: 'white', borderRadius: '15px', padding: '25px', boxShadow: '0 8px 20px rgba(0,0,0,0.04)', border: '1px solid #f0f0f0' }}>
                                            <h3 style={{ fontSize: '1.3rem', color: '#2c3e50', marginBottom: '20px', borderBottom: '2px solid #329576', paddingBottom: '10px', display: 'block' }}>Γενική Αναζήτηση</h3>
                                            <div className="filters-grid" style={{ gap: '20px' }}>
                                                <div>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#7f8c8d', marginBottom: '8px', display: 'block' }}>Ονομα</label>
                                                    <input className="green-border-input" style={{ width: '80%', border: '1px solid #e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem', backgroundColor: '#f8f9fa', outline: 'none', transition: 'all 0.2s' }} placeholder="π.χ. Max" value={filters.name || ''} onChange={e => setFilters({ ...filters, name: e.target.value })} onFocus={e => e.target.style.borderColor = '#329576'} onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
                                                </div>
                                                <div>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#7f8c8d', marginBottom: '8px', display: 'block' }}>Περιοχη</label>
                                                    <input className="green-border-input" style={{ width: '80%', border: '1px solid #e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem', backgroundColor: '#f8f9fa', outline: 'none', transition: 'all 0.2s' }} placeholder="π.χ. Αθήνα" value={filters.location || ''} onChange={e => setFilters({ ...filters, location: e.target.value })} onFocus={e => e.target.style.borderColor = '#329576'} onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
                                                </div>
                                                <div style={{ padding: '4px 0', alignSelf: 'center' }}>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#7f8c8d', marginBottom: '10px', display: 'block' }}>Ειδος</label>
                                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="species" value="" checked={!filters.species || filters.species === ''} onChange={e => setFilters({ ...filters, species: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Όλα
                                                        </label>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="species" value="dog" checked={filters.species === 'dog'} onChange={e => setFilters({ ...filters, species: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Σκύλος
                                                        </label>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="species" value="cat" checked={filters.species === 'cat'} onChange={e => setFilters({ ...filters, species: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Γάτα
                                                        </label>
                                                    </div>
                                                </div>
                                                <div style={{ padding: '4px 0', alignSelf: 'center' }}>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#7f8c8d', marginBottom: '10px', display: 'block' }}>Φυλο</label>
                                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="gender" value="" checked={!filters.gender || filters.gender === ''} onChange={e => setFilters({ ...filters, gender: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Όλα
                                                        </label>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="gender" value="Αρσενικό" checked={filters.gender === 'Αρσενικό'} onChange={e => setFilters({ ...filters, gender: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Αρσενικό
                                                        </label>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.95rem', color: '#2c3e50', fontWeight: '500' }}>
                                                            <input type="radio" name="gender" value="Θηλυκό" checked={filters.gender === 'Θηλυκό'} onChange={e => setFilters({ ...filters, gender: e.target.value })} style={{ accentColor: '#329576', width: '18px', height: '18px', cursor: 'pointer' }} />
                                                            Θηλυκό
                                                        </label>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#7f8c8d', marginBottom: '8px', display: 'block' }}>Ηλικια</label>
                                                    <input className="green-border-input" style={{ width: '80%', border: '1px solid #e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem', backgroundColor: '#f8f9fa', outline: 'none', transition: 'all 0.2s' }} placeholder="π.χ. 2" value={filters.age || ''} onChange={e => setFilters({ ...filters, age: e.target.value })} onFocus={e => e.target.style.borderColor = '#329576'} onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
                                                <button className="search-btn" style={{ flex: 1, justifyContent: 'center', fontSize: '1.05rem', padding: '10px', borderRadius: '10px', background: '#f5f5f5', color: '#555', border: '1px solid #e0e0e0', transition: 'all 0.3s ease' }} onClick={() => { setFilters({ name: '', location: '', species: '', gender: '', age: '' }); setFilteredPets(pets); setCurrentPage(1); }} onMouseOver={e => { e.currentTarget.style.background = '#ebebeb'; e.currentTarget.style.transform = 'translateY(-2px)' }} onMouseOut={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.transform = 'translateY(0)' }}>Εκκαθάριση</button>
                                                <button className="search-btn blue-btn" style={{ flex: 2, border: 'none', justifyContent: 'center', fontSize: '1.05rem', padding: '10px', borderRadius: '10px', background: 'var(--primary-green)', boxShadow: '0 4px 12px rgba(50, 149, 118, 0.3)', transition: 'all 0.3s ease' }} onClick={handleFilterSearch} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}><Search size={20} style={{ marginRight: '8px' }} /> Αναζήτηση</button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="results-container">
                                        <div className="pets-list-area">
                                            <div className="pets-grid-cards">
                                                {currentItems.map(pet => (
                                                    <div key={pet.id} className="pet-card-item" onClick={() => setSelectedPet(pet)} style={{ cursor: 'pointer', borderTop: pet.status === 'found' ? '4px solid #FF9800' : '4px solid #d32f2f' }}>
                                                        <div className="pet-img-wrapper" style={{ position: 'relative' }}>
                                                            {pet.image ? <img src={pet.image} alt={pet.name} onError={e => e.target.style.display = 'none'} /> : <div className={`placeholder-img ${pet.species}`}><div className="silhouette"></div></div>}
                                                            <div style={{ position: 'absolute', top: '10px', right: '10px', background: pet.status === 'found' ? '#FF9800' : '#d32f2f', color: 'white', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.7rem' }}>
                                                                {pet.status === 'found' ? 'ΒΡΕΘΗΚΕ' : 'ΧΑΘΗΚΕ'}
                                                            </div>
                                                        </div>
                                                        <div className="pet-details">
                                                            <h4>{pet.name}</h4>
                                                            <div style={{ fontSize: '0.9rem', color: '#666' }}><MapPin size={14} /> {pet.location}</div>
                                                            <div style={{ fontSize: '0.9rem', color: '#666' }}><Calendar size={14} /> {pet.date || '-'}</div>
                                                            <button style={{ marginTop: '10px', padding: '5px 10px', background: pet.status === 'found' ? '#FF9800' : '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>Προβολή Αγγελίας</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            {totalPages > 1 && <div className="pagination">{Array.from({ length: totalPages }, (_, i) => <span key={i + 1} onClick={() => setCurrentPage(i + 1)} className={`page-number ${currentPage === i + 1 ? 'active' : ''}`}>{i + 1}</span>)}</div>}
                                        </div>
                                        <div className="map-sidebar">
                                            <div className="map-container" style={{ height: '600px', borderRadius: '12px', border: viewMode === 'missing' ? '2px solid #d32f2f' : '2px solid #FF9800' }}>
                                                <MapContainer center={[37.98, 23.72]} zoom={9} style={{ height: '100%', width: '100%' }}>
                                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                                    {currentItems.map(pet => (
                                                        <Marker key={pet.id} position={[pet.lat, pet.lng]}>
                                                            <Popup>
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <strong>{pet.name}</strong><br />{pet.location}<br />
                                                                    <button style={{ marginTop: '5px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '0.8rem' }} onClick={() => setSelectedPet(pet)}>Προβολή Προφίλ</button>
                                                                </div>
                                                            </Popup>
                                                        </Marker>
                                                    ))}
                                                </MapContainer>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Detail View */}
                            {selectedPet && (
                                <div className="pet-detail-view" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
                                    <button onClick={() => setSelectedPet(null)} style={{ marginTop: '30px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', color: '#666', fontSize: '1rem' }}>
                                        <ArrowLeft size={20} /> Επιστροφή στη λίστα
                                    </button>

                                    <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                                        <div style={{ flex: '1', minWidth: '300px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                                            <div style={{ position: 'relative' }}>
                                                <img src={selectedPet.image || 'placeholder.jpg'} alt={selectedPet.name} style={{ width: '100%', height: '350px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px' }} onError={e => e.target.style.display = 'none'} />
                                                <div style={{ position: 'absolute', top: '10px', right: '10px', background: selectedPet.status === 'found' ? '#FF9800' : '#d32f2f', color: 'white', padding: '5px 12px', borderRadius: '20px', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
                                                    {selectedPet.status === 'found' ? 'ΒΡΕΘΗΚΕ (ΑΝΑΖΗΤΕΙΤΑΙ ΙΔΙΟΚΤΗΤΗΣ)' : 'ΧΑΘΗΚΕ'}
                                                </div>
                                            </div>
                                            <h2 style={{ fontSize: '2rem', marginBottom: '5px', color: '#333' }}>{selectedPet.name}</h2>
                                            <div style={{ borderTop: '1px solid #eee', paddingTop: '15px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', color: '#555' }}>
                                                    <MapPin size={20} color="#2196F3" /> <span style={{ fontWeight: '500' }}>{selectedPet.location}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ flex: '1.5', minWidth: '300px', background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                                            <h3 style={{ marginBottom: '20px', color: '#333', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Λεπτομέρειες</h3>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px' }}>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Microchip</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.microchip || '-'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Είδος</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.species === 'dog' ? 'Σκύλος' : selectedPet.species === 'cat' ? 'Γάτα' : 'Άλλο'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Ηλικία</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.age || '-'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Φύλο</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.gender || '-'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Μέγεθος</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.size || '-'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Χρώμα</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.color || '-'}</div></div>
                                                <div><label style={{ fontSize: '0.85rem', color: '#888' }}>Τρίχωμα</label><div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{selectedPet.hair || '-'}</div></div>
                                            </div>

                                            {/* ΚΟΥΜΠΙΑ ΕΝΕΡΓΕΙΑΣ - ΔΙΑΧΩΡΙΣΜΟΣ */}

                                            {/* ΠΕΡΙΠΤΩΣΗ 1: ΧΑΘΗΚΕ (MISSING) -> ΜΟΝΟ WIZARD */}
                                            {selectedPet.status === 'missing' && (
                                                <button
                                                    style={{ marginTop: '30px', background: '#FF9800', color: 'white', border: 'none', padding: '15px 30px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', width: '100%', fontSize: '1.1rem', boxShadow: '0 4px 10px rgba(255, 152, 0, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                                                    onClick={() => setIsFoundWizardOpen(true)}
                                                >
                                                    <CheckCircle size={24} /> Δήλωση Εύρεσης
                                                </button>
                                            )}

                                            {/* ΠΕΡΙΠΤΩΣΗ 2: ΒΡΕΘΗΚΕ (FOUND) -> ΜΟΝΟ ΤΗΛΕΦΩΝΟ */}
                                            {selectedPet.status === 'found' && (
                                                <a href={`tel:${selectedPet.ownerPhone}`} style={{ textDecoration: 'none', marginTop: '30px', display: 'block' }}>
                                                    <button style={{ width: '100%', background: '#2196F3', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem', boxShadow: '0 4px 10px rgba(33, 150, 243, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                                        <Phone size={24} /> Καλέστε τον Ευρέτη: {selectedPet.ownerPhone}
                                                    </button>
                                                </a>
                                            )}

                                        </div>
                                    </div>

                                    <div style={{ marginTop: '30px', height: '400px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #ddd', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                                        <MapContainer center={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            <Marker position={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]}><Popup>{selectedPet.name} - {selectedPet.location}</Popup></Marker>
                                        </MapContainer>
                                    </div>
                                </div>
                            )}
                        </>
                    )
                }

            </main >
            <Footer />
        </div >
    );
};

export default MissingPetsPage;