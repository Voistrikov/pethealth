import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import moment from 'moment';
import 'moment/locale/el';
import { ChevronLeft, Check, X, Trash2, CalendarClock, Plus } from 'lucide-react';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const VetAppointmentDetailsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { appointment } = location.state || {};

    if (!appointment) return <div style={{ padding: '40px' }}>Δεν βρέθηκε.</div>;

    const status = appointment.status || 'confirmed';
    const isRegistration = appointment.type === 'registration' || appointment.details?.visitType === 'registration';

    // Handlers
    const handleConfirm = async () => {
        try {
            await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'confirmed' })
            });
            navigate('/vet/my-appointments');
        } catch (e) { alert("Σφάλμα"); }
    };

    const handleCancel = async () => {
        if (window.confirm("Ακύρωση ραντεβού;")) {
            try {
                await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'cancelled' })
                });
                navigate('/vet/my-appointments');
            } catch (e) { alert("Σφάλμα"); }
        }
    };

    const handleDelete = async () => {
        if (window.confirm("Οριστική διαγραφή;")) {
            try {
                await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'DELETE' });
                navigate('/vet/my-appointments');
            } catch (e) { alert("Σφάλμα"); }
        }
    };

    const handleReschedule = () => {
        navigate('/vet/my-appointments', { state: { prefill: appointment } });
    };

    const handleRegisterPet = async () => {
        const tempDetails = appointment.details?.tempPetDetails;
        if (!tempDetails) { alert("Δεν βρέθηκαν στοιχεία νέου κατοικιδίου."); return; }

        const microchip = window.prompt("Εισάγετε το Microchip του ζώου:");
        if (!microchip) return;

        try {
            // 1. Fetch Owner
            const ownerRes = await fetch(`http://localhost:5000/users/${appointment.ownerId}`);
            const ownerData = await ownerRes.json();

            if (!ownerData) { alert("Δεν βρέθηκε ο ιδιοκτήτης."); return; }

            // 2. Create New Pet Object
            const newPet = {
                pet_id: `p_${Date.now()}`,
                name: tempDetails.name,
                species: tempDetails.species,
                gender: tempDetails.gender,
                microchip: microchip,
                birth_date: "2024-01-01", // Default/Unknown
                weight_kg: "-",
                neutered: false,
                image: "", // Placeholder or default image
                medical_history: { vaccines: [], exams: [], surgeries: [] }
            };

            const updatedPets = [...(ownerData.owner_details?.pets || []), newPet];

            // 3. Update Owner
            await fetch(`http://localhost:5000/users/${appointment.ownerId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    owner_details: {
                        ...ownerData.owner_details,
                        pets: updatedPets
                    }
                })
            });

            // 4. Complete Appointment
            await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'completed' })
            });

            alert("Το κατοικίδιο δημιουργήθηκε και το ραντεβού ολοκληρώθηκε.");
            navigate('/vet/my-appointments');

        } catch (e) {
            console.error(e);
            alert("Σφάλμα κατά τη διαδικασία εγγραφής.");
        }
    };

    return (
        <div className="landing-container dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: "/vet/my-appointments" }, { name: "Στοιχεία Ραντεβού", url: null }]} />
            <div className="dashboard-layout">
                <div className="sidebar-area"><VetNavbar /></div>
                <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: '1220px', backgroundColor: '#f8f9fa' }}>

                    <div style={{ marginBottom: '20px' }}>
                        <h1 style={{ fontSize: '2.5rem', color: '#87CEEB' }}>Στοιχεία Ραντεβού</h1>
                        <button onClick={() => navigate(-1)} style={styles.backLink}><ChevronLeft size={18} /> Επιστροφή</button>
                    </div>

                    <div style={styles.card}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>
                            <h2 style={styles.cardHeader}>Ραντεβού {isRegistration && <span style={{ fontSize: '0.8em', color: '#2563eb' }}>(Εγγραφή)</span>}</h2>
                            <span style={{
                                padding: '5px 12px', borderRadius: '15px', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase',
                                backgroundColor: status === 'confirmed' ? '#d1fae5' : (status === 'cancelled' ? '#fee2e2' : (status === 'completed' ? '#e0f2fe' : '#fef3c7')),
                                color: status === 'confirmed' ? '#065f46' : (status === 'cancelled' ? '#991b1b' : (status === 'completed' ? '#0369a1' : '#92400e'))
                            }}>
                                {status === 'confirmed' ? 'Επιβεβαιωμένο' : (status === 'cancelled' ? 'Ακυρωμένο' : (status === 'completed' ? 'Ολοκληρωμένο' : 'Εκκρεμεί'))}
                            </span>
                        </div>
                        <div style={styles.section}>
                            <p><strong>Ιδιοκτήτης:</strong> {appointment.ownerSurname} {appointment.ownerName}</p>
                            <p><strong>Ζώο:</strong> {appointment.petName}</p>
                            <p><strong>Ημερομηνία:</strong> {moment(appointment.start).format('DD/MM/YYYY HH:mm')}</p>
                            {/* Show temp details if available */}
                            {appointment.details?.tempPetDetails && (
                                <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#f0f9ff', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <strong>Στοιχεία προς Εγγραφή:</strong><br />
                                    Είδος: {appointment.details.tempPetDetails.species}<br />
                                    Φύλο: {appointment.details.tempPetDetails.gender === 'male' ? 'Αρσενικό' : 'Θηλυκό'}
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={styles.actions}>
                        {isRegistration && status !== 'completed' && status !== 'cancelled' && (
                            <button style={styles.registerBtn} onClick={handleRegisterPet}>
                                <Plus size={18} /> Εγγραφή Ζώου & Ολοκλήρωση
                            </button>
                        )}

                        {status === 'pending' && <button style={styles.confirmBtn} onClick={handleConfirm}><Check size={18} /> Επιβεβαίωση</button>}
                        {status !== 'cancelled' ? (
                            <button style={styles.cancelBtn} onClick={handleCancel}><X size={18} /> Ακύρωση</button>
                        ) : (
                            <button style={styles.deleteBtn} onClick={handleDelete}><Trash2 size={18} /> Οριστική Διαγραφή</button>
                        )}
                        <button style={styles.rescheduleBtn} onClick={handleReschedule}><CalendarClock size={18} /> Επαναπρογραμματισμός</button>
                    </div>

                </main>
            </div>
            <Footer />
        </div>
    );
};

const styles = {
    backLink: { display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: '#0ea5e9', cursor: 'pointer' },
    card: { backgroundColor: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', maxWidth: '600px', marginBottom: '20px' },
    cardHeader: { margin: 0, fontSize: '1.5rem', color: '#333' },
    section: { lineHeight: '1.8', fontSize: '1.1rem' },
    actions: { display: 'flex', gap: '15px', maxWidth: '600px' },
    confirmBtn: { flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    cancelBtn: { flex: 1, backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    deleteBtn: { flex: 1, backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    rescheduleBtn: { flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    registerBtn: { flex: 1.5, backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
};

export default VetAppointmentDetailsPage;