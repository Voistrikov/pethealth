import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/el';
import { Calendar as CalendarIcon, Clock, MapPin, Syringe, AlertCircle, CheckCircle, Trash2, RefreshCw, Plus, Stethoscope, X, Info } from 'lucide-react';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

moment.locale('el');

const OwnerAppointmentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [vaccineReminders, setVaccineReminders] = useState([]);
    const [uiMessage, setUiMessage] = useState(null); // Toast State

    const [confirmAction, setConfirmAction] = useState(null); // { id, type }

    const showToast = (text, type = 'success') => {
        setUiMessage({ text, type });
        setTimeout(() => setUiMessage(null), 3000);
    };

    // 1. Fetch Appointments με Ειδικό Φιλτράρισμα
    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:5000/appointments');
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.appointments || []);

                const myApps = list
                    .filter(app => {
                        // Περίπτωση 1: Υπάρχει ownerId και ταιριάζει με του χρήστη
                        if (String(app.ownerId) === String(user.id)) return true;

                        // Περίπτωση 2: Το ραντεβού φτιάχτηκε από γιατρό (guest ή χωρίς ownerId) και ταιριάζει το Surname
                        // Ελέγχουμε και το root πεδίο και το details (για συμβατότητα με παλιά δεδομένα)
                        const isGuestOrMissing = !app.ownerId || String(app.ownerId) === 'guest';
                        const surname = app.ownerSurname || app.details?.ownerSurname; // Το root πεδίο έχει προτεραιότητα στα νέα δεδομένα

                        if (isGuestOrMissing && surname === user.surname) return true;

                        return false;
                    })
                    // --- ΛΟΓΙΚΗ ΦΙΛΤΡΑΡΙΣΜΑΤΟΣ ---
                    .filter(app => {
                        // 1. Αν ακυρώθηκε από τον ΙΔΙΟΚΤΗΤΗ -> Κρύψτο (διαγράφεται από τα γεγονότα του)
                        if (app.status === 'cancelled' && app.cancelledBy === 'owner') return false;

                        // 2. Αν ακυρώθηκε από τον ΚΤΗΝΙΑΤΡΟ -> Δείξτο (για να κάνει reschedule)
                        // 3. Αν είναι ενεργό -> Δείξτο
                        return true;
                    })
                    .map(app => {
                        let typeLabel = 'Επίσκεψη';
                        let colorClass = '#3b82f6';

                        switch (app.type) {
                            case 'vaccine': typeLabel = 'Εμβολιασμός'; colorClass = '#3b82f6'; break;
                            case 'surgery': typeLabel = 'Επέμβαση'; colorClass = '#22c55e'; break;
                            case 'exam': typeLabel = 'Εξέταση'; colorClass = '#f97316'; break;
                            default: typeLabel = 'Επίσκεψη';
                        }

                        return {
                            ...app,
                            start: new Date(app.start),
                            end: new Date(app.end),
                            typeLabel,
                            colorClass,
                            status: app.status || 'confirmed',
                            cancelledBy: app.cancelledBy, // Κρατάμε ποιος το ακύρωσε
                            petNameRaw: app.petName,
                            typeRaw: app.type
                        };
                    });

                const sortedApps = myApps.sort((a, b) => a.start - b.start);
                setAppointments(sortedApps);

                // Reminders Logic (Vaccines)
                if (user?.owner_details?.pets) {
                    const remindersList = [];
                    const now = moment();
                    const oneMonthFromNow = moment().add(1, 'month');

                    user.owner_details.pets.forEach(pet => {
                        if (pet.medical_history?.vaccines) {
                            const performedDates = [];
                            pet.medical_history.vaccines.forEach(vac => {
                                const d = moment(vac.date, ['DD/MM/YYYY', 'YYYY-MM-DD'], 'el');
                                if (d.isValid()) performedDates.push(d);
                            });

                            const hasFutureBooking = sortedApps.some(app =>
                                app.petNameRaw === pet.name &&
                                app.typeRaw === 'vaccine' &&
                                app.status !== 'cancelled' &&
                                moment(app.start).isAfter(now)
                            );

                            if (hasFutureBooking) return;

                            pet.medical_history.vaccines.forEach(vac => {
                                if (vac.next && vac.next !== '-') {
                                    const nextDate = moment(vac.next, ['DD MMMM YYYY', 'DD/MM/YYYY'], 'el');
                                    if (nextDate.isValid()) {
                                        // "Να είναι από πριν ένα μήνα μέχρι έναν μήνα μετά"
                                        const rangeStart = nextDate.clone().subtract(1, 'month');
                                        const rangeEnd = nextDate.clone().add(1, 'month');

                                        const isFulfilled = performedDates.some(pDate => pDate.isBetween(rangeStart, rangeEnd, 'day', '[]'));
                                        if (!isFulfilled) {
                                            const isOverdue = nextDate.isBefore(now, 'day');
                                            if (isOverdue || nextDate.isSameOrBefore(oneMonthFromNow)) {
                                                remindersList.push({
                                                    petName: pet.name, microchip: pet.microchip, product: vac.product,
                                                    dateStr: vac.next, dateObj: nextDate, isOverdue: isOverdue
                                                });
                                            }
                                        }
                                    }
                                }
                            });
                        }
                    });
                    remindersList.sort((a, b) => a.dateObj - b.dateObj);
                    setVaccineReminders(remindersList);
                }

            } catch (err) { console.error(err); }
        };
        fetchData();
    }, [user]);

    // --- Handlers ---

    const handleBookClick = (microchip = null) => {
        navigate(microchip ? `/owner/my-appointments/book-appointment/${microchip}` : `/owner/my-appointments/book-appointment`);
    };

    const handleCardClick = (app) => {
        navigate(`/owner/my-appointments/${app.id}`, { state: { appointment: app } });
    };

    // Trigger Confirmation
    const handleCancelClick = (id, e) => {
        e.stopPropagation();
        setConfirmAction({ id, type: 'cancel' });
    };

    const handleDeleteClick = (id, e) => {
        e.stopPropagation();
        setConfirmAction({ id, type: 'delete' });
    };

    // Execute Action
    const handleConfirmYes = async (e) => {
        e.stopPropagation();
        if (!confirmAction) return;

        const { id, type } = confirmAction;

        if (type === 'cancel') {
            // Ακύρωση από Ιδιοκτήτη (Soft Delete -> cancelledBy: 'owner')
            try {
                await fetch(`http://localhost:5000/appointments/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        status: 'cancelled',
                        cancelledBy: 'owner' // Σημαία: Ακυρώθηκε από ιδιοκτήτη
                    })
                });

                // Το αφαιρούμε ΤΕΛΕΙΩΣ από την προβολή του ιδιοκτήτη
                setAppointments(prev => prev.filter(a => a.id !== id));
                showToast("Το ραντεβού ακυρώθηκε επιτυχώς.");
            } catch (e) { console.error(e); showToast("Σφάλμα επικοινωνίας.", "error"); }

        } else if (type === 'delete') {
            // Διαγραφή (Για να σβήσει την ειδοποίηση ακύρωσης του γιατρού αν δεν θέλει reschedule)
            try {
                await fetch(`http://localhost:5000/appointments/${id}`, { method: 'DELETE' });
                setAppointments(prev => prev.filter(a => a.id !== id));
                showToast("Διαγράφηκε.");
            } catch (e) { showToast("Σφάλμα.", "error"); }
        }

        setConfirmAction(null);
    };

    const handleConfirmNo = (e) => {
        e.stopPropagation();
        setConfirmAction(null);
    };

    const handleReschedule = (app, e) => {
        if (e) e.stopPropagation();
        // Πηγαίνουμε στη φόρμα κρατώντας το ID για να διαγραφεί/ακυρωθεί το παλιό
        navigate(`/owner/my-appointments/book-appointment`, {
            state: {
                vetId: app.vetId,
                petName: app.petName,
                rescheduleId: app.id
            }
        });
    };

    return (
        <div className="landing-container dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Ραντεβού μου", url: null }]} />

            <div className="dashboard-layout">
                <div className="sidebar-area"><OwnerNavbar /></div>

                <main className="dashboard-main" style={{ padding: '30px 40px', marginLeft: '250px', maxWidth: '1200px', position: 'relative' }}>

                    {/* Toast Notification */}
                    {uiMessage && (
                        <div style={{
                            position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
                            padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 9999, fontWeight: '600', fontSize: '0.95rem',
                            backgroundColor: uiMessage.type === 'error' ? '#fecaca' : '#d1fae5',
                            color: uiMessage.type === 'error' ? '#b91c1c' : '#065f46',
                            border: `1px solid ${uiMessage.type === 'error' ? '#f87171' : '#34d399'}`
                        }}>
                            {uiMessage.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                            {uiMessage.text}
                        </div>
                    )}

                    <div style={{ marginBottom: '30px', marginTop: '10px' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', margin: 0, fontFamily: 'Segoe UI' }}>
                            τα Ραντεβού μου
                        </h1>
                    </div>

                    {/* Hero Section */}
                    <div style={styles.heroSection}>
                        <div style={styles.heroContent}>
                            <div style={styles.heroIconBox}>
                                <Stethoscope size={32} color="white" />
                            </div>
                            <div>
                                <h2 style={styles.heroTitle}>Χρειάζεστε Κτηνίατρο;</h2>
                                <p style={styles.heroSubtitle}>Κλείστε ραντεβού για εμβόλιο ή διαγνωστική εξέταση εύκολα και γρήγορα.</p>
                            </div>
                        </div>
                        <button onClick={() => handleBookClick()} style={styles.heroBookBtn}>
                            <Plus size={20} /> Κλείσε Ραντεβού Τώρα
                        </button>
                    </div>

                    <div style={styles.gridContainer}>

                        <div style={styles.column}>
                            <h2 style={styles.sectionTitle}>
                                <CalendarIcon size={22} style={{ marginRight: '10px', color: '#2D9CDB' }} />
                                Προγραμματισμένα & Ειδοποιήσεις
                            </h2>

                            <div style={styles.listContainer}>
                                {appointments.filter(a => moment(a.start).isAfter(moment())).length > 0 ? (
                                    appointments
                                        .filter(a => moment(a.start).isAfter(moment()))
                                        .map((app, idx) => {
                                            // Έλεγχος αν ακυρώθηκε από γιατρό
                                            const isVetCancelled = app.status === 'cancelled' && app.cancelledBy === 'vet';

                                            return (
                                                <div
                                                    key={app.id}
                                                    style={{
                                                        ...styles.card,
                                                        opacity: isVetCancelled ? 0.8 : 1, // Λίγο πιο αχνό αν είναι ακυρωμένο
                                                        borderColor: isVetCancelled ? '#fca5a5' : '#f0f0f0', // Κόκκινο περίγραμμα αν ακυρώθηκε από γιατρό
                                                        backgroundColor: isVetCancelled ? '#fef2f2' : 'white',
                                                        cursor: 'pointer'
                                                    }}
                                                    onClick={() => handleCardClick(app)}
                                                >
                                                    <div style={{ ...styles.cardLeftBorder, backgroundColor: isVetCancelled ? '#ef4444' : app.colorClass }}></div>
                                                    <div style={styles.cardContent}>
                                                        <div style={styles.cardHeader}>
                                                            <span style={{
                                                                ...styles.badge,
                                                                backgroundColor: app.status === 'pending' ? '#fef3c7' : (isVetCancelled ? '#fee2e2' : app.colorClass + '20'),
                                                                color: app.status === 'pending' ? '#d97706' : (isVetCancelled ? '#991b1b' : app.colorClass)
                                                            }}>
                                                                {isVetCancelled ? 'ΑΚΥΡΩΘΗΚΕ ΑΠΟ ΙΑΤΡΟ' : (app.status === 'pending' ? 'Εκκρεμεί' : app.typeLabel)}
                                                            </span>
                                                            <span style={styles.dateText}>{moment(app.start).format('dddd, DD/MM')}</span>
                                                        </div>

                                                        <h3 style={{ ...styles.petName, textDecoration: isVetCancelled ? 'line-through' : 'none' }}>{app.petName}</h3>

                                                        <div style={styles.timeRow}>
                                                            <Clock size={16} color="#666" />
                                                            <span>{moment(app.start).format('HH:mm')} - {moment(app.end).format('HH:mm')}</span>
                                                        </div>
                                                        <div style={styles.locationRow}>
                                                            <MapPin size={16} color="#666" />
                                                            <span>PetCare Clinic</span>
                                                        </div>

                                                        {/* Ειδικό μήνυμα αν ακυρώθηκε από γιατρό */}
                                                        {isVetCancelled && (
                                                            <div style={styles.vetCancelMsg}>
                                                                <Info size={14} /> Ο γιατρός ακύρωσε το ραντεβού. Παρακαλώ επιλέξτε νέα ώρα.
                                                            </div>
                                                        )}

                                                        <div style={styles.cardActions}>
                                                            {/* Show Confirmation UI or Default Actions */}
                                                            {confirmAction && confirmAction.id === app.id ? (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', justifyContent: 'flex-end' }}>
                                                                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: confirmAction.type === 'delete' ? '#991b1b' : '#b91c1c' }}>
                                                                        {confirmAction.type === 'delete' ? 'Διαγραφή;' : 'Ακύρωση;'}
                                                                    </span>
                                                                    <button onClick={handleConfirmYes} style={{ ...styles.textBtnCancel, color: '#16a34a' }}><CheckCircle size={14} /> Ναι</button>
                                                                    <button onClick={handleConfirmNo} style={{ ...styles.textBtnCancel, color: '#6b7280' }}><X size={14} /> Όχι</button>
                                                                </div>
                                                            ) : (
                                                                isVetCancelled ? (
                                                                    <>
                                                                        {/* Επιλογές για "Vet Cancelled": Επαναπρογραμματισμός ή Διαγραφή ειδοποίησης */}
                                                                        <button onClick={(e) => handleReschedule(app, e)} style={styles.textBtnReschedule}><RefreshCw size={14} /> Επαναπρογραμματισμός</button>
                                                                        <button onClick={(e) => handleDeleteClick(app.id, e)} style={styles.textBtnDelete}><Trash2 size={14} /> Απόρριψη</button>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        {/* Κανονικές Επιλογές */}
                                                                        <button onClick={(e) => handleReschedule(app, e)} style={styles.textBtnReschedule}><RefreshCw size={14} /> Αλλαγή</button>
                                                                        <button onClick={(e) => handleCancelClick(app.id, e)} style={styles.textBtnCancel}><X size={14} /> Ακύρωση</button>
                                                                    </>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                ) : (
                                    <div style={styles.emptyState}>
                                        <CheckCircle size={40} color="#ccc" style={{ marginBottom: '10px' }} />
                                        <p>Δεν υπάρχουν προγραμματισμένα ραντεβού.</p>
                                    </div>
                                )}
                            </div>

                            {/* --- HISTORY SECTION --- */}
                            {appointments.some(a => moment(a.start).isSameOrBefore(moment())) && (
                                <div style={{ marginTop: '40px' }}>
                                    <h2 style={{ ...styles.sectionTitle, color: '#6b7280', borderBottom: '2px solid #e5e7eb' }}>
                                        <Clock size={22} style={{ marginRight: '10px', color: '#9ca3af' }} />
                                        Ιστορικό
                                    </h2>
                                    <div style={styles.listContainer}>
                                        {appointments
                                            .filter(a => moment(a.start).isSameOrBefore(moment()))
                                            .sort((a, b) => b.start - a.start) // Sort descending for history
                                            .map((app) => (
                                                <div
                                                    key={app.id}
                                                    style={{
                                                        ...styles.card,
                                                        backgroundColor: '#f9fafb',
                                                        borderColor: '#e5e7eb',
                                                        opacity: 0.85
                                                    }}
                                                    onClick={() => handleCardClick(app)}
                                                >
                                                    <div style={{ ...styles.cardLeftBorder, backgroundColor: '#9ca3af' }}></div>
                                                    <div style={styles.cardContent}>
                                                        <div style={styles.cardHeader}>
                                                            <span style={{
                                                                ...styles.badge,
                                                                backgroundColor: '#f3f4f6',
                                                                color: '#6b7280'
                                                            }}>
                                                                ΟΛΟΚΛΗΡΩΘΗΚΕ
                                                            </span>
                                                            <span style={styles.dateText}>{moment(app.start).format('dddd, DD/MM/YYYY')}</span>
                                                        </div>

                                                        <h3 style={{ ...styles.petName, color: '#4b5563' }}>{app.petName}</h3>

                                                        <div style={styles.timeRow}>
                                                            <span style={{ fontWeight: '600' }}>{app.typeLabel}</span>
                                                        </div>

                                                        <div style={styles.cardActions}>
                                                            {confirmAction && confirmAction.id === app.id ? (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', justifyContent: 'flex-end' }}>
                                                                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#b91c1c' }}>Διαγραφή;</span>
                                                                    <button onClick={handleConfirmYes} style={{ ...styles.textBtnCancel, color: '#16a34a' }}><CheckCircle size={14} /> Ναι</button>
                                                                    <button onClick={handleConfirmNo} style={{ ...styles.textBtnCancel, color: '#6b7280' }}><X size={14} /> Όχι</button>
                                                                </div>
                                                            ) : (
                                                                <button onClick={(e) => handleDeleteClick(app.id, e)} style={{ ...styles.textBtnDelete, marginLeft: 'auto', cursor: 'pointer' }}><Trash2 size={14} /> Διαγραφή από Ιστορικό</button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Στήλη 2: Εκκρεμότητες */}
                        <div style={styles.column}>
                            <h2 style={styles.sectionTitle}>
                                <AlertCircle size={22} style={{ marginRight: '10px', color: '#DC2626' }} />
                                Εκκρεμότητες
                            </h2>

                            <div style={styles.listContainer}>
                                {vaccineReminders.length > 0 ? (
                                    vaccineReminders.map((rem, idx) => (
                                        <div key={idx} style={styles.reminderCard}>
                                            <div style={styles.reminderContent}>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <div style={styles.iconBox}>
                                                            <Syringe size={20} color="#DC2626" />
                                                        </div>
                                                        <div>
                                                            <h4 style={styles.remPetName}>{rem.petName}</h4>
                                                            <p style={styles.remProduct}>{rem.product}</p>
                                                        </div>
                                                    </div>
                                                    {rem.isOverdue ? (
                                                        <span style={styles.overdueBadge}>ΕΚΠΡΟΘΕΣΜΟ</span>
                                                    ) : (
                                                        <span style={styles.upcomingBadge}>ΠΡΟΣΕΧΩΣ</span>
                                                    )}
                                                </div>

                                                <div style={styles.remFooter}>
                                                    <span style={{ color: rem.isOverdue ? '#DC2626' : '#555', fontSize: '0.9rem' }}>
                                                        Προθεσμία: <strong>{rem.dateStr}</strong>
                                                    </span>
                                                    <button
                                                        onClick={() => handleBookClick(rem.microchip)}
                                                        style={styles.actionBtn}
                                                    >
                                                        Κλείσε Ραντεβού
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div style={styles.emptyState}>
                                        <CheckCircle size={40} color="#27AE60" style={{ marginBottom: '10px' }} />
                                        <p>Όλα εντάξει! Δεν υπάρχουν εκκρεμότητες.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </main>
            </div >
            <Footer />
        </div >
    );
};

const styles = {
    heroSection: {
        backgroundColor: 'white', borderRadius: '16px', padding: '25px', marginBottom: '40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e5e7eb',
        background: 'linear-gradient(to right, #ffffff, #f0f9ff)'
    },
    heroContent: { display: 'flex', alignItems: 'center', gap: '20px' },
    heroIconBox: {
        width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#29abe2',
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.3)'
    },
    heroTitle: { margin: 0, fontSize: '1.4rem', color: '#1f2937', fontWeight: '700' },
    heroSubtitle: { margin: '5px 0 0 0', color: '#6b7280', fontSize: '1rem' },
    heroBookBtn: {
        backgroundColor: '#29abe2', color: 'white', border: 'none', padding: '15px 30px',
        borderRadius: '30px', fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(41, 171, 226, 0.4)', transition: 'transform 0.2s',
        display: 'flex', alignItems: 'center', gap: '8px'
    },
    gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' },
    column: { display: 'flex', flexDirection: 'column', gap: '20px' },
    sectionTitle: { fontSize: '1.4rem', color: '#444', borderBottom: '2px solid #eee', paddingBottom: '10px', margin: 0, display: 'flex', alignItems: 'center' },
    listContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', border: '1px solid #f0f0f0', transition: 'transform 0.2s, box-shadow 0.2s' },
    cardLeftBorder: { width: '6px' },
    cardContent: { padding: '20px', flex: 1 },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' },
    dateText: { fontSize: '0.9rem', color: '#888', fontWeight: '500' },
    petName: { margin: '0 0 10px 0', fontSize: '1.2rem', color: '#333' },
    timeRow: { display: 'flex', alignItems: 'center', gap: '8px', color: '#555', fontSize: '0.95rem', marginBottom: '5px' },
    locationRow: { display: 'flex', alignItems: 'center', gap: '8px', color: '#888', fontSize: '0.85rem' },
    cardActions: { marginTop: '15px', display: 'flex', gap: '15px', paddingTop: '10px', borderTop: '1px solid #f0f0f0' },
    textBtnCancel: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' },
    textBtnDelete: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '5px' },
    textBtnReschedule: { background: 'none', border: 'none', color: '#29abe2', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '5px' },
    vetCancelMsg: { fontSize: '0.85rem', color: '#b91c1c', marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px', fontStyle: 'italic' },
    emptyState: { padding: '40px', textAlign: 'center', color: '#888', backgroundColor: '#f9fafb', borderRadius: '12px', border: '2px dashed #eee' },
    reminderCard: { backgroundColor: '#fff5f5', borderRadius: '12px', border: '1px solid #fed7d7', padding: '15px' },
    reminderContent: { display: 'flex', flexDirection: 'column', gap: '15px' },
    iconBox: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    remPetName: { margin: 0, fontSize: '1.1rem', color: '#333' },
    remProduct: { margin: 0, fontSize: '0.9rem', color: '#666' },
    overdueBadge: { backgroundColor: '#DC2626', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', height: 'fit-content' },
    upcomingBadge: { backgroundColor: '#f59e0b', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', height: 'fit-content' },
    remFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #fee2e2', paddingTop: '10px' },
    actionBtn: { backgroundColor: '#DC2626', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' },
};

export default OwnerAppointmentsPage;