import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    User, Calendar, Clock, CheckCircle, ChevronLeft, ChevronRight,
    MapPin, Search, PawPrint, AlertTriangle, Stethoscope, Plus, Dog, Cat
} from 'lucide-react';
import moment from 'moment';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import { useAuth } from '../../components/AuthContext';
import AppointmentScheduler from '../../components/owner/AppointmentScheduler';

import '../../styles/SubPages.css';

import defaultUserImage from '../../assets/default_user.png';
import defaultDogImage from '../../assets/default_dog.png';
import defaultCatImage from '../../assets/default_cat.png';
import defaultPetImage from '../../assets/pet_info.png';

const OwnerBookingPage = () => {
    const { microchip } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    // Αν υπάρχει rescheduleId στο state, ξεκινάμε από το βήμα 3 (Ημερολόγιο)
    const isReschedule = !!location.state?.rescheduleId;

    // --- State Steps ---
    const [step, setStep] = useState(isReschedule ? 3 : 1);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    // --- Data States ---
    const [vets, setVets] = useState([]);
    const [recentVets, setRecentVets] = useState([]);
    const [showAllVets, setShowAllVets] = useState(false);
    const [existingAppointments, setExistingAppointments] = useState([]);

    // --- Selection States ---
    const [selectedVet, setSelectedVet] = useState(null);
    const [selectedPet, setSelectedPet] = useState(null);

    // --- Step 3 State ---
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedTime, setSelectedTime] = useState(null);
    const [visitType, setVisitType] = useState('vaccine');
    const [comments, setComments] = useState('');

    // ID παλιού ραντεβού (αν κάνουμε reschedule)
    const oldAppointmentId = location.state?.rescheduleId || null;

    // 1. Φόρτωση Δεδομένων
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const usersRes = await fetch('http://localhost:5000/users?role=vet');
                const userData = await usersRes.json();
                const doctors = Array.isArray(userData) ? userData : userData.users.filter(u => u.role === 'vet');
                setVets(doctors);

                const appRes = await fetch('http://localhost:5000/appointments');
                const appData = await appRes.json();
                setExistingAppointments(Array.isArray(appData) ? appData : appData.appointments || []);

                // ΑΥΤΟΜΑΤΗ ΕΠΙΛΟΓΗ ΓΙΑΤΡΟΥ (Αν έχουμε vetId από το προηγούμενο ραντεβού)
                if (location.state?.vetId) {
                    const targetId = String(location.state.vetId);
                    const preSelectedVet = doctors.find(d => String(d.id) === targetId);
                    if (preSelectedVet) {
                        setSelectedVet(preSelectedVet);
                    }
                }

                // Logic for recent vets
                if (user?.owner_details?.pets) {
                    const historyVetNames = new Set();
                    user.owner_details.pets.forEach(pet => {
                        const h = pet.medical_history || {};
                        if (h.vaccines) h.vaccines.forEach(v => { if (v.vet) historyVetNames.add(v.vet); });
                        if (h.exams) h.exams.forEach(e => { if (e.vet) historyVetNames.add(e.vet); });
                    });
                    const foundVets = doctors.filter(doc => {
                        const docName = doc.name?.toLowerCase().trim() || "";
                        const docSurname = doc.surname?.toLowerCase().trim() || "";
                        return Array.from(historyVetNames).some(historyName => {
                            const hNameLower = historyName.toLowerCase();
                            return hNameLower.includes(docName) && hNameLower.includes(docSurname);
                        });
                    });
                    setRecentVets(foundVets);
                }

            } catch (err) {
                console.error("Error loading data:", err);
            } finally {
                setIsLoading(false);
            }
        };

        if (user) fetchData();

        // ΑΥΤΟΜΑΤΗ ΕΠΙΛΟΓΗ ΚΑΤΟΙΚΙΔΙΟΥ
        if (user?.owner_details) {
            if (microchip) {
                const pet = user.owner_details.pets.find(p => p.microchip === microchip);
                if (pet) setSelectedPet(pet);
            } else if (location.state?.petName) { // Από reschedule
                const pet = user.owner_details.pets.find(p => p.name === location.state.petName);
                if (pet) setSelectedPet(pet);
            } else if (user.owner_details.pets.length > 0) {
                setSelectedPet(user.owner_details.pets[0]);
            }
        }
    }, [user, microchip, location.state]);

    // --- Helpers ---
    const translateGender = (gender) => {
        const g = gender?.toLowerCase();
        if (g === 'male' || g === 'αρσενικό') return 'Αρσενικό';
        if (g === 'female' || g === 'θηλυκό') return 'Θηλυκό';
        return gender || '-';
    };

    const translateSpecies = (species) => {
        const s = species?.toLowerCase();
        if (s === 'dog' || s === 'σκύλος') return 'Σκύλος';
        if (s === 'cat' || s === 'γάτα') return 'Γάτα';
        return species || '-';
    };

    // --- Handlers ---
    const handleNext = () => {
        setErrorMessage('');
        if (step === 1 && !selectedVet) { setErrorMessage("Επιλέξτε Κτηνίατρο."); return; }
        if (step === 2 && !selectedPet) { setErrorMessage("Επιλέξτε Κατοικίδιο."); return; }
        if (step === 3 && (!selectedDate || !selectedTime)) { setErrorMessage("Επιλέξτε Ημέρα και Ώρα."); return; }
        if (step < 4) setStep(step + 1);
    };

    const handleBack = () => {
        setErrorMessage('');
        // Αν είναι reschedule και πατήσει πίσω στο βήμα 3, πάει στην αρχική για να μην μπερδευτεί
        if (isReschedule && step === 3) {
            navigate('/owner/my-appointments');
        } else if (step > 1) {
            setStep(step - 1);
        } else {
            navigate('/owner/my-appointments');
        }
    };

    // --- SAVE HANDLER (UPDATED) ---
    const handleBooking = async () => {
        setErrorMessage('');
        const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
        const startIso = moment(`${formattedDate}T${selectedTime}`).toISOString();
        const durationMinutes = 30;
        const endIso = moment(startIso).add(durationMinutes, 'minutes').toISOString();

        const newAppointment = {
            vetId: selectedVet.id,
            ownerId: user.id,
            petName: selectedPet.name,
            // Τίτλος: (Τύπος) Επώνυμο
            title: `(${visitType === 'vaccine' ? 'Ε' : (visitType === 'exam' ? 'Δ' : 'Χ')}) ${user.surname}`,
            start: startIso,
            end: endIso,
            type: visitType,
            status: 'pending', // Το νέο ραντεβού ξεκινά πάντα ως 'pending'
            details: {
                ownerName: user.name, ownerSurname: user.surname, petType: selectedPet.species,
                petMicrochip: selectedPet.microchip, visitType: visitType, comments: comments
            }
        };

        try {
            // 1. Δημιουργία ΝΕΟΥ ραντεβού
            const res = await fetch('http://localhost:5000/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAppointment)
            });

            if (res.ok) {
                // 2. Αν είναι Reschedule, ΑΚΥΡΩΝΟΥΜΕ το παλιό (Soft Delete)
                // Αντί για DELETE, κάνουμε PATCH -> cancelledBy: 'owner'
                // Έτσι ο γιατρός θα δει: 1 Ακυρωμένο (παλιό) και 1 Εκκρεμές (νέο)
                if (oldAppointmentId) {
                    await fetch(`http://localhost:5000/appointments/${oldAppointmentId}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            status: 'cancelled',
                            cancelledBy: 'owner' // Σημαντικό: Δείχνει ότι ακυρώθηκε από τον ιδιοκτήτη (λόγω αλλαγής)
                        })
                    });
                }
                navigate('/owner/my-appointments');
            } else {
                setErrorMessage("Προέκυψε σφάλμα κατά την αποθήκευση.");
            }
        } catch (err) {
            setErrorMessage("Αδυναμία σύνδεσης με τον διακομιστή.");
        }
    };

    // --- UI COMPONENTS FOR STEPS ---

    // STEP 1: Modern Vet Selection
    const renderStep1 = () => {
        const displayVets = showAllVets ? vets : recentVets;
        // const title = showAllVets ? "Επιλογή Κτηνιάτρου" : "Οι Κτηνίατροί μου";
        const title = "Επιλογή Κτηνιάτρου";

        return (
            <div style={styles.fadeIn}>
                <div style={styles.headerRow}>
                    <h3 style={styles.stepTitle}>{title}</h3>
                    {!showAllVets && (
                        <button onClick={() => navigate('/owner/my-appointments/find-vet')} style={styles.outlineBtn}>
                            <Search size={16} /> Εύρεση Νέου
                        </button>
                    )}
                </div>

                <div style={styles.grid}>
                    {displayVets.map(vet => (
                        <div
                            key={vet.id}
                            style={{
                                ...styles.modernCard,
                                ...(selectedVet?.id === vet.id ? styles.cardActive : {})
                            }}
                            onClick={() => { setSelectedVet(vet); setErrorMessage(''); }}
                        >
                            <div style={styles.avatarWrapper}>
                                <img
                                    src={vet.avatar || defaultUserImage}
                                    alt="vet"
                                    style={styles.avatarImg}
                                    onError={(e) => { e.target.onerror = null; e.target.src = defaultUserImage }}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={styles.cardTitle}>Δρ. {vet.name} {vet.surname}</div>
                                <div style={styles.cardSubtitle}>{vet.vet_details?.clinic_name || 'Ιδιώτης Κτηνίατρος'}</div>
                                <div style={styles.cardDetail}>
                                    <MapPin size={14} style={{ marginRight: '5px' }} /> {vet.vet_details?.address_info?.city || 'Αθήνα'}
                                </div>
                            </div>
                            <div style={styles.selectionIndicator}>
                                {selectedVet?.id === vet.id}
                            </div>
                        </div>
                    ))}
                </div>
                {displayVets.length === 0 && (
                    <div style={styles.emptyState}>
                        <p>Δεν βρέθηκαν κτηνίατροι στο ιστορικό.</p>
                        <button onClick={() => setShowAllVets(true)} style={styles.primaryBtn}>Προβολή Όλων</button>
                    </div>
                )}
            </div>
        );
    };

    // STEP 2: Modern Pet Selection
    const renderStep2 = () => (
        <div style={styles.fadeIn}>
            <h3 style={styles.stepTitle}>Επιλογή Κατοικιδίου</h3>

            {/* Vet Summary Pill */}
            {selectedVet && (
                <div style={styles.summaryPill}>
                    <Stethoscope size={16} />
                    <span>Επιλεγμένος Γιατρός: <strong>{selectedVet.name} {selectedVet.surname}</strong></span>
                    {/* Αν δεν είναι Reschedule, επιτρέπουμε αλλαγή */}
                    {!isReschedule && <button onClick={() => setStep(1)} style={styles.textLink}>Αλλαγή</button>}
                </div>
            )}

            <div style={styles.grid}>
                {user.owner_details.pets.map(p => (
                    <div
                        key={p.microchip}
                        style={{
                            ...styles.modernCard,
                            ...(selectedPet?.microchip === p.microchip ? styles.cardActive : {})
                        }}
                        onClick={() => { setSelectedPet(p); setErrorMessage(''); }}
                    >
                        <div style={styles.petAvatarWrapper}>
                            <img src={p.image} alt={p.name} style={styles.avatarImg} onError={(e) => e.target.src = defaultPetImage} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={styles.cardTitle}>{p.name}</div>
                            <div style={styles.cardSubtitle}>{translateSpecies(p.species)} • {translateGender(p.gender)}</div>
                            <div style={styles.cardDetail}><span style={{ fontWeight: '500' }}>Microchip:</span> {p.microchip}</div>
                        </div>
                        <div style={styles.selectionIndicator}>
                            {selectedPet?.microchip === p.microchip}
                        </div>
                    </div>
                ))}

                {/* NEW PET OPTION */}
                <div
                    style={{
                        ...styles.modernCard,
                        ...(selectedPet?.id === 'new_pet' ? styles.cardActive : { border: '1px dashed #ccc', backgroundColor: '#fafafa' }),
                        flexDirection: selectedPet?.id === 'new_pet' ? 'column' : 'row',
                        alignItems: selectedPet?.id === 'new_pet' ? 'flex-start' : 'center',
                        gap: selectedPet?.id === 'new_pet' ? '15px' : '0'
                    }}
                    onClick={() => {
                        if (selectedPet?.id !== 'new_pet') {
                            setSelectedPet({ id: 'new_pet', name: 'Νέο Κατοικίδιο', species: 'Άγνωστο', microchip: '-', image: defaultPetImage });
                            setErrorMessage('');
                        }
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <div style={{ ...styles.petAvatarWrapper, backgroundColor: '#e0f2fe', marginRight: '15px' }}>
                            <Plus size={24} color="#0284c7" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ ...styles.cardTitle, color: '#0284c7' }}>Νέο Κατοικίδιο</div>
                            <div style={styles.cardSubtitle}>Προσθήκη νέου ζώου</div>
                        </div>
                        <div style={styles.selectionIndicator}>
                            {selectedPet?.id === 'new_pet'}
                        </div>
                    </div>

                    {/* Species Selection for New Pet */}
                    {selectedPet?.id === 'new_pet' && (
                        <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '5px' }}>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPet({ ...selectedPet, species: 'Dog', image: defaultDogImage });
                                }}
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    flex: 1, padding: '8px', borderRadius: '8px', border: selectedPet.species === 'Dog' ? '2px solid #2D9CDB' : '1px solid #e5e7eb',
                                    backgroundColor: selectedPet.species === 'Dog' ? '#e0f2fe' : 'white', cursor: 'pointer', fontWeight: '600', color: selectedPet.species === 'Dog' ? '#0369a1' : '#6b7280'
                                }}
                            >
                                <Dog size={18} /> Σκύλος
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPet({ ...selectedPet, species: 'Cat', image: defaultCatImage });
                                }}
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    flex: 1, padding: '8px', borderRadius: '8px', border: selectedPet.species === 'Cat' ? '2px solid #2D9CDB' : '1px solid #e5e7eb',
                                    backgroundColor: selectedPet.species === 'Cat' ? '#e0f2fe' : 'white', cursor: 'pointer', fontWeight: '600', color: selectedPet.species === 'Cat' ? '#0369a1' : '#6b7280'
                                }}
                            >
                                <Cat size={18} /> Γάτα
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    // STEP 4: Modern Summary Receipt
    const renderStep4 = () => (
        <div style={styles.fadeIn}>
            <h3 style={styles.stepTitle}>Επιβεβαίωση Ραντεβού</h3>
            <div style={styles.receiptCard}>
                <div style={styles.receiptHeader}>
                    <CheckCircle size={40} color="#d97706" /> {/* Πορτοκαλί για pending */}
                    <h2>Σχεδόν Έτοιμοι!</h2>
                    <p>Το ραντεβού θα σταλεί για επιβεβαίωση στον κτηνίατρο.</p>
                </div>

                <div style={styles.receiptBody}>
                    <div style={styles.receiptItem}>
                        <div style={styles.receiptIcon}><User size={18} /></div>
                        <div>
                            <div style={styles.receiptLabel}>Κτηνίατρος</div>
                            <div style={styles.receiptValue}>Δρ. {selectedVet?.name} {selectedVet?.surname}</div>
                            <div style={styles.receiptSub}>{selectedVet?.vet_details?.clinic_name}</div>
                        </div>
                    </div>

                    <div style={styles.receiptDivider}></div>

                    <div style={styles.receiptItem}>
                        <div style={styles.receiptIcon}><PawPrint size={18} /></div>
                        <div>
                            <div style={styles.receiptLabel}>Κατοικίδιο</div>
                            <div style={styles.receiptValue}>{selectedPet?.name}</div>
                            <div style={styles.receiptSub}>{translateSpecies(selectedPet?.species)}</div>
                        </div>
                    </div>

                    <div style={styles.receiptDivider}></div>

                    <div style={styles.receiptRow}>
                        <div style={styles.receiptItem}>
                            <div style={styles.receiptIcon}><Calendar size={18} /></div>
                            <div>
                                <div style={styles.receiptLabel}>Ημερομηνία</div>
                                <div style={styles.receiptValue}>{moment(selectedDate).format('DD/MM/YYYY')}</div>
                            </div>
                        </div>
                        <div style={styles.receiptItem}>
                            <div style={styles.receiptIcon}><Clock size={18} /></div>
                            <div>
                                <div style={styles.receiptLabel}>Ώρα</div>
                                <div style={styles.receiptValue}>{selectedTime}</div>
                            </div>
                        </div>
                    </div>

                    {comments && (
                        <div style={styles.receiptNote}>
                            <strong>Σχόλια:</strong> {comments}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const steps = [
        { num: 1, label: 'Κτηνίατρος' },
        { num: 2, label: 'Κατοικίδιο' },
        { num: 3, label: 'Ραντεβού' },
        { num: 4, label: 'Κλείσιμο' }
    ];

    return (
        <div className="landing-container dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Ραντεβού μου", url: "/owner/my-appointments" }, { name: "Προγραμματισμός Ραντεβού", url: null }]} />
            <div className="dashboard-layout">
                <div className="sidebar-area"><OwnerNavbar /></div>
                <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: 'calc(100% - 250px)' }}>

                    <h1 style={styles.pageTitle}>{isReschedule ? 'Επαναπρογραμματισμός Ραντεβού' : 'Προγραμματισμός Ραντεβού'}</h1>

                    {/* Stepper (Δείχνουμε μόνο αν δεν είναι reschedule για απλότητα, ή όλα αν θέλετε) */}
                    {!isReschedule && (
                        <div style={styles.stepperContainer}>
                            {/* Background Line (Gray) */}
                            <div style={styles.stepperLine}></div>
                            {/* Progress Line (Colored) - Width depends on step */}
                            <div style={{
                                ...styles.stepperLine,
                                backgroundColor: '#FFB085',
                                width: `${(step - 1) * 25}%`, // Each step adds 25% (since flex:1 splits space into 4)
                                zIndex: 0,
                                transition: 'width 0.3s ease'
                            }}></div>

                            {[
                                { num: 1, label: 'Επιλογή Κτηνιάτρου' },
                                { num: 2, label: 'Επιλογή Κατοικιδίου' },
                                { num: 3, label: 'Ημερομηνία & Ώρα' },
                                { num: 4, label: 'Επιβεβαίωση' }
                            ].map(s => (
                                <div key={s.num} style={{ ...styles.stepItem, cursor: step > s.num ? 'pointer' : 'default' }} onClick={() => step > s.num && setStep(s.num)}>
                                    <div style={{
                                        ...styles.stepCircle,
                                        backgroundColor: step >= s.num ? '#FFB085' : '#eee',
                                        color: step >= s.num ? 'white' : '#999',
                                        border: step >= s.num ? '2px solid #FFB085' : '2px solid #eee'
                                    }}>
                                        {s.num === 1 && <User size={20} />}
                                        {s.num === 2 && <PawPrint size={20} />}
                                        {s.num === 3 && <Calendar size={20} />}
                                        {s.num === 4 && <CheckCircle size={20} />}
                                    </div>
                                    <div style={{ ...styles.stepLabel, color: step >= s.num ? '#333' : '#bbb', fontWeight: step === s.num ? '700' : '400' }}>
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Main Content */}
                    <div style={styles.contentArea}>
                        {isLoading ? (
                            <div style={{ textAlign: 'center', padding: '40px' }}>Φόρτωση...</div>
                        ) : (
                            <>
                                {/* Αν είναι reschedule, προσπερνάμε τα βήματα 1 και 2 */}
                                {step === 1 && !isReschedule && renderStep1()}
                                {step === 2 && !isReschedule && renderStep2()}
                                {step === 3 && (
                                    <AppointmentScheduler
                                        selectedVet={selectedVet}
                                        existingAppointments={existingAppointments}
                                        selectedDate={selectedDate}
                                        setSelectedDate={setSelectedDate}
                                        selectedTime={selectedTime}
                                        setSelectedTime={(t) => { setSelectedTime(t); setErrorMessage(''); }}
                                        visitType={visitType}
                                        setVisitType={setVisitType}
                                        comments={comments}
                                        setComments={setComments}
                                        isLocked={isReschedule}
                                    />
                                )}
                                {step === 4 && renderStep4()}
                            </>
                        )}
                    </div>

                    {/* Error Message Display */}
                    {errorMessage && (
                        <div style={styles.errorContainer}>
                            <AlertTriangle size={18} />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Footer Buttons */}
                    <div style={styles.footerButtons}>
                        <button onClick={handleBack} style={styles.backBtn}>
                            <ChevronLeft size={18} /> {step === 1 || (isReschedule && step === 3) ? 'Επιστροφή' : 'Προηγούμενο'}
                        </button>
                        {step < 4 ? (
                            <button onClick={handleNext} style={styles.nextBtn}>Επόμενο <ChevronRight size={18} /></button>
                        ) : (
                            <button onClick={handleBooking} style={styles.confirmBtn}>Ολοκλήρωση Κράτησης</button>
                        )}
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

// --- Updated Modern Styles ---
const styles = {
    pageTitle: { fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', margin: 0, fontFamily: 'Segoe UI', marginTop: '10px', marginBottom: '30px', marginLeft: '10px' },

    // Stepper
    stepperContainer: { display: 'flex', justifyContent: 'space-between', position: 'relative', maxWidth: '800px', margin: '0 auto 40px auto' },
    stepperLine: { position: 'absolute', top: '25px', left: '12.5%', width: '75%', height: '4px', backgroundColor: '#eee', zIndex: 0 },
    stepItem: { zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 },
    stepCircle: { width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', transition: 'all 0.3s' },
    stepLabel: { fontSize: '0.9rem' },

    // Content Layout
    contentArea: { maxWidth: '900px', margin: '0 auto', minHeight: '350px', backgroundColor: '#fff', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }, // Removed marginLeft
    fadeIn: { animation: 'fadeIn 0.4s ease-out' },
    headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
    stepTitle: { fontSize: '1.4rem', color: '#FFB085', fontWeight: '700', margin: 0, marginTop: '-30px', marginBottom: '20px' },

    // Buttons
    outlineBtn: { backgroundColor: 'transparent', color: '#2D9CDB', border: '1px solid #2D9CDB', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: '600' },
    primaryBtn: { backgroundColor: '#2D9CDB', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' },

    // Grid & Cards
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' },
    modernCard: {
        display: 'flex', alignItems: 'center', gap: '15px', padding: '20px 13px',
        borderRadius: '16px', border: '2px solid #f0f0f0', backgroundColor: '#fff',
        cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
        position: 'relative', minWidth: '260px', borderColor: '#f0f0f0',
    },
    cardActive: {
        borderColor: '#2D9CDB', backgroundColor: '#f0f9ff', boxShadow: '0 8px 20px rgba(45, 156, 219, 0.15)', transform: 'translateY(-2px)'
    },
    avatarWrapper: { width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#f3f4f6', flexShrink: 0 },
    petAvatarWrapper: { width: '70px', height: '70px', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#f3f4f6', flexShrink: 0 },
    avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
    cardTitle: { fontWeight: '700', color: '#1f2937', fontSize: '1.05rem', marginBottom: '4px' },
    cardSubtitle: { fontSize: '0.9rem', color: '#6b7280', marginBottom: '8px' },
    cardDetail: { fontSize: '0.85rem', color: '#4b5563', display: 'flex', alignItems: 'center' },
    selectionIndicator: { marginLeft: 'auto' },

    // Step 2 Pill
    summaryPill: {
        display: 'inline-flex', alignItems: 'center', gap: '10px',
        padding: '8px 16px', backgroundColor: '#e0f2fe', color: '#0369a1',
        borderRadius: '20px', fontSize: '0.95rem', marginBottom: '25px'
    },
    textLink: { background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9rem', marginLeft: '5px' },

    // Step 4 Receipt
    receiptCard: {
        maxWidth: '500px', margin: '0 auto', backgroundColor: '#fff',
        border: '1px solid #eee', borderRadius: '20px', overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
    },
    receiptHeader: { backgroundColor: '#fff7ed', padding: '30px 20px', textAlign: 'center', borderBottom: '1px dashed #fed7aa' },
    receiptBody: { padding: '30px' },
    receiptItem: { display: 'flex', gap: '15px', alignItems: 'flex-start', marginBottom: '5px' },
    receiptIcon: {
        width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f3f4f6',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280'
    },
    receiptLabel: { fontSize: '0.85rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' },
    receiptValue: { fontSize: '1.1rem', color: '#1f2937', fontWeight: '600', marginTop: '2px' },
    receiptSub: { fontSize: '0.9rem', color: '#6b7280' },
    receiptDivider: { height: '1px', backgroundColor: '#f3f4f6', margin: '20px 0' },
    receiptRow: { display: 'flex', justifyContent: 'space-between' },
    receiptNote: { marginTop: '20px', padding: '15px', backgroundColor: '#fff7ed', borderRadius: '8px', color: '#9a3412', fontSize: '0.9rem' },

    // Footer Buttons
    backBtnWrapper: { display: 'flex', alignItems: 'center' },
    errorContainer: {
        marginTop: '20px', padding: '12px', backgroundColor: '#fef2f2',
        color: '#b91c1c', borderRadius: '8px', fontSize: '0.95rem',
        display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center',
        border: '1px solid #fecaca'
    },
    footerButtons: { maxWidth: '900px', margin: '30px auto 0', display: 'flex', justifyContent: 'space-between' }, // Removed marginLeft
    backBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', border: '2px solid #f3f4f6', color: '#6b7280', backgroundColor: 'white', borderRadius: '12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', transition: 'all 0.2s' },
    nextBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 30px', border: 'none', color: 'white', backgroundColor: '#2D9CDB', borderRadius: '12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', boxShadow: '0 4px 12px rgba(45, 156, 219, 0.3)' },
    confirmBtn: { padding: '14px 40px', border: 'none', color: 'white', backgroundColor: '#27AE60', borderRadius: '12px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(39, 174, 96, 0.3)' }
};

export default OwnerBookingPage;