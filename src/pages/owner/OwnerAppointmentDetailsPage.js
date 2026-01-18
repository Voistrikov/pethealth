import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import moment from 'moment';
import 'moment/locale/el';
import { ChevronLeft, X, Trash2, RefreshCw, Calendar, Clock, MapPin, User, Stethoscope, Phone, Mail, FileText, PawPrint, Info } from 'lucide-react';
import '../../styles/SubPages.css';

const OwnerAppointmentDetailsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { appointment } = location.state || {};

    const [vetDetails, setVetDetails] = useState(null);

    useEffect(() => {
        if (appointment?.vetId) {
            fetch(`http://localhost:5000/users/${appointment.vetId}`)
                .then(res => res.json())
                .then(data => setVetDetails(data))
                .catch(err => console.error("Error fetching vet details:", err));
        }
    }, [appointment]);

    if (!appointment) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Δεν βρέθηκαν πληροφορίες ραντεβού.</div>;
    }

    const status = appointment.status || 'confirmed';
    const isVetCancelled = status === 'cancelled' && appointment.cancelledBy === 'vet';

    const translateType = (type) => {
        switch (type) {
            case 'vaccine': return 'Εμβολιασμός';
            case 'exam': return 'Διαγνωστική Εξέταση';
            case 'surgery': return 'Χειρουργική Επέμβαση';
            default: return 'Επίσκεψη';
        }
    };

    const translateSpecies = (species) => {
        if (!species) return '-';
        const s = species.toLowerCase();
        if (s.includes('dog') || s.includes('σκύ')) return 'Σκύλος';
        if (s.includes('cat') || s.includes('γάτ')) return 'Γάτα';
        return species;
    };

    // --- Handlers ---
    const handleCancel = async () => {
        if (window.confirm("Θέλετε να ακυρώσετε το ραντεβού;")) {
            try {
                await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        status: 'cancelled',
                        cancelledBy: 'owner' // Flag: Cancelled by owner
                    })
                });
                navigate('/owner/my-appointments');
            } catch (e) { alert("Σφάλμα"); }
        }
    };

    const handleDelete = async () => {
        if (window.confirm("Οριστική διαγραφή;")) {
            try {
                await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'DELETE' });
                navigate('/owner/my-appointments');
            } catch (e) { alert("Σφάλμα"); }
        }
    };

    const handleReschedule = () => {
        navigate(`/owner/my-appointments/book-appointment`, {
            state: {
                vetId: appointment.vetId,
                petName: appointment.petName,
                rescheduleId: appointment.id
            }
        });
    };

    return (
        <div className="landing-container dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Ραντεβού", url: "/owner/my-appointments" }, { name: "Λεπτομέρειες", url: null }]} />

            <div className="dashboard-layout">
                <div className="sidebar-area"><OwnerNavbar /></div>

                <main className="dashboard-main" style={{ padding: '30px 40px', marginLeft: '250px', maxWidth: '1200px' }}>

                    <div style={{ marginBottom: '20px' }}>
                        <button onClick={() => navigate(-1)} style={styles.backLink}><ChevronLeft size={18} /> Επιστροφή</button>
                    </div>

                    <div style={styles.detailCard}>
                        <div style={styles.header}>
                            <h1 style={styles.title}>Λεπτομέρειες Ραντεβού</h1>
                            <span style={{
                                ...styles.statusBadge,
                                backgroundColor: status === 'pending' ? '#fef3c7' : (status === 'cancelled' ? '#fee2e2' : '#d1fae5'),
                                color: status === 'pending' ? '#d97706' : (status === 'cancelled' ? '#991b1b' : '#065f46')
                            }}>
                                {isVetCancelled ? 'ΑΚΥΡΩΘΗΚΕ ΑΠΟ ΙΑΤΡΟ' : (status === 'pending' ? 'Εκκρεμεί' : (status === 'cancelled' ? 'Ακυρωμένο' : 'Επιβεβαιωμένο'))}
                            </span>
                        </div>

                        {/* Ειδοποίηση αν ακυρώθηκε από γιατρό */}
                        {isVetCancelled && (
                            <div style={styles.alertBox}>
                                <Info size={20} />
                                <div>
                                    <strong>Ο κτηνίατρος ακύρωσε αυτό το ραντεβού.</strong>
                                    <br />Παρακαλώ επιλέξτε "Επαναπρογραμματισμός" για να βρείτε νέα ώρα ή "Διαγραφή" για να το αφαιρέσετε.
                                </div>
                            </div>
                        )}

                        <div style={styles.grid}>
                            {/* Στήλη 1: Στοιχεία Επίσκεψης */}
                            <div style={styles.infoBlock}>
                                <h3 style={styles.subTitle}><Calendar size={20} /> Στοιχεία Επίσκεψης</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Ημερομηνία:</strong> {moment(appointment.start).format('dddd, DD MMMM YYYY')}</div>
                                    <div style={styles.row}><strong>Ώρα:</strong> {moment(appointment.start).format('HH:mm')} - {moment(appointment.end).format('HH:mm')}</div>
                                    <div style={styles.row}><strong>Υπηρεσία:</strong> {translateType(appointment.type)}</div>
                                </div>

                                <div style={styles.divider}></div>

                                {vetDetails ? (
                                    <div style={styles.dataGroup}>
                                        <div style={styles.row}><strong>{vetDetails.vet_details?.clinic_name || '-'}</strong></div>
                                        <div style={styles.row}><strong>Ιατρός:</strong> {vetDetails.name} {vetDetails.surname}</div>
                                        <div style={styles.row}><MapPin size={16} className="icon-sm" /> {vetDetails.vet_details?.address_info?.street || '-'}, {vetDetails.vet_details?.address_info?.city || '-'}</div>
                                        <div style={styles.row}><Phone size={16} className="icon-sm" /> {vetDetails.phone || '-'}</div>
                                        <div style={styles.row}><Mail size={16} className="icon-sm" /> {vetDetails.email || '-'}</div>
                                    </div>
                                ) : (
                                    <div>Φόρτωση στοιχείων ιατρού...</div>
                                )}
                            </div>

                            {/* Στήλη 2: Πελάτης */}
                            <div style={styles.infoBlock}>
                                <h3 style={styles.subTitle}><User size={20} /> Στοιχεία Ιδιοκτήτη</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Όνομα:</strong> {appointment.details?.ownerName || '-'}</div>
                                    <div style={styles.row}><strong>Επώνυμο:</strong> {appointment.details?.ownerSurname || '-'}</div>
                                </div>

                                <div style={styles.divider}></div>

                                <h3 style={styles.subTitle}><PawPrint size={20} /> Στοιχεία Κατοικιδίου</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Όνομα:</strong> {appointment.petName}</div>
                                    <div style={styles.row}><strong>Είδος:</strong> {translateSpecies(appointment.details?.petType)}</div>
                                    <div style={styles.row}><strong>Microchip:</strong> {appointment.details?.petMicrochip || '-'}</div>
                                </div>

                                <div style={styles.divider}></div>

                                <h3 style={styles.subTitle}><FileText size={20} /> Σχόλια</h3>
                                <div style={styles.commentsBox}>
                                    {appointment.details?.comments || "Κανένα σχόλιο."}
                                </div>
                            </div>
                        </div>

                        <div style={styles.actions}>
                            {moment(appointment.end).isBefore(moment()) ? (
                                <div style={{ textAlign: 'center', color: '#6b7280', fontStyle: 'italic', fontSize: '1rem', width: '100%', padding: '10px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
                                    Το ραντεβού έχει ολοκληρωθεί.
                                </div>
                            ) : isVetCancelled ? (
                                <>
                                    <button onClick={handleReschedule} style={styles.btnReschedule}><RefreshCw size={18} /> Επαναπρογραμματισμός</button>
                                    <button onClick={handleDelete} style={styles.btnDelete}><Trash2 size={18} /> Διαγραφή από Ιστορικό</button>
                                </>
                            ) : status !== 'cancelled' ? (
                                <>
                                    <button onClick={handleReschedule} style={styles.btnReschedule}><RefreshCw size={18} /> Επαναπρογραμματισμός</button>
                                    <button onClick={handleCancel} style={styles.btnCancel}><X size={18} /> Ακύρωση Ραντεβού</button>
                                </>
                            ) : (
                                // Ακυρωμένο από ιδιοκτήτη -> Μπορεί να το διαγράψει οριστικά ή να το επαναπρογραμματίσει
                                <>
                                    <button onClick={handleReschedule} style={styles.btnReschedule}><RefreshCw size={18} /> Επαναπρογραμματισμός</button>
                                    <button onClick={handleDelete} style={styles.btnDelete}><Trash2 size={18} /> Διαγραφή από Ιστορικό</button>
                                </>
                            )}
                        </div>
                    </div>

                </main>
            </div>
            <Footer />
        </div>
    );
};

const styles = {
    backLink: { display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: '#0ea5e9', cursor: 'pointer', fontSize: '1rem', fontWeight: '500' },
    detailCard: { backgroundColor: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', maxWidth: '900px', margin: '0 auto', border: '1px solid #f0f0f0' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '30px' },
    title: { margin: 0, fontSize: '1.8rem', color: '#1f2937' },
    statusBadge: { padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' },
    alertBox: { backgroundColor: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '15px', borderRadius: '8px', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '15px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', marginBottom: '40px' },
    infoBlock: { display: 'flex', flexDirection: 'column', gap: '15px' },
    subTitle: { fontSize: '1.1rem', color: '#3b82f6', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 },
    dataGroup: { display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '10px' },
    row: { fontSize: '1rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '8px' },
    divider: { height: '1px', backgroundColor: '#eee', margin: '10px 0' },
    commentsBox: { backgroundColor: '#f9fafb', padding: '15px', borderRadius: '8px', color: '#555', fontStyle: 'italic', border: '1px dashed #ddd' },
    actions: { display: 'flex', gap: '15px', paddingTop: '20px', borderTop: '1px solid #eee' },
    btnReschedule: { flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    btnCancel: { flex: 1, backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    btnDelete: { flex: 1, backgroundColor: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
};

export default OwnerAppointmentDetailsPage;