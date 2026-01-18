import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import moment from 'moment';
import 'moment/locale/el';
import { ChevronLeft, Check, X, Trash2, CalendarClock, User, PawPrint, Calendar, MapPin, Phone, Mail, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const VetAppointmentDetailsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    const { appointment } = location.state || {};
    const [uiMessage, setUiMessage] = useState(null);

    if (!appointment) return <div style={{ padding: '40px' }}>Δεν βρέθηκε.</div>;

    const status = appointment.status || 'confirmed';

    const showToast = (text, type = 'success') => {
        setUiMessage({ text, type });
        setTimeout(() => setUiMessage(null), 3000);
    };

    const translateType = (type) => {
        switch (type) { case 'vaccine': return 'Εμβολιασμός'; case 'exam': return 'Διαγνωστική Εξέταση'; case 'surgery': return 'Χειρουργική Επέμβαση'; default: return 'Επίσκεψη'; }
    };
    const translateSpecies = (species) => {
        if (!species) return '-'; const s = species.toLowerCase(); if (s.includes('dog') || s.includes('σκύ')) return 'Σκύλος'; if (s.includes('cat') || s.includes('γάτ')) return 'Γάτα'; return species;
    };

    const handleConfirm = async () => {
        try {
            await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'confirmed' }) });
            showToast("Επιβεβαιώθηκε!");
            setTimeout(() => navigate('/vet/my-appointments'), 1000);
        } catch (e) { showToast("Σφάλμα", "error"); }
    };

    const handleCancel = async () => {
        try {
            await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'cancelled' }) });
            showToast("Ακυρώθηκε.");
            setTimeout(() => navigate('/vet/my-appointments'), 1000);
        } catch (e) { showToast("Σφάλμα", "error"); }
    };

    const handleDelete = async () => {
        try {
            await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'DELETE' });
            showToast("Διαγράφηκε.");
            setTimeout(() => navigate('/vet/my-appointments'), 1000);
        } catch (e) { showToast("Σφάλμα", "error"); }
    };

    const handleReschedule = () => {
        navigate('/vet/my-appointments', { state: { prefill: appointment } });
    };

    return (
        <div className="landing-container dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "Ραντεβού", url: "/vet/my-appointments" }, { name: "Λεπτομέρειες", url: null }]} />
            <div className="dashboard-layout">
                <div className="sidebar-area"><VetNavbar /></div>
                <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: '1220px', backgroundColor: '#f8f9fa', position: 'relative' }}>

                    {uiMessage && (
                        <div style={{
                            position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 9999, fontWeight: '600', fontSize: '0.95rem',
                            backgroundColor: uiMessage.type === 'error' ? '#fecaca' : '#d1fae5', color: uiMessage.type === 'error' ? '#b91c1c' : '#065f46', border: `1px solid ${uiMessage.type === 'error' ? '#f87171' : '#34d399'}`
                        }}>
                            {uiMessage.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                            {uiMessage.text}
                        </div>
                    )}

                    <div style={{ marginBottom: '20px' }}>
                        <button onClick={() => navigate(-1)} style={styles.backLink}><ChevronLeft size={18} /> Επιστροφή</button>
                    </div>

                    <div style={styles.detailCard}>
                        <div style={styles.header}>
                            <h1 style={styles.title}>Λεπτομέρειες Ραντεβού</h1>
                            <span style={{
                                ...styles.statusBadge,
                                backgroundColor: status === 'confirmed' ? '#d1fae5' : (status === 'cancelled' ? '#f1f5f9' : '#fee2e2'),
                                color: status === 'confirmed' ? '#065f46' : (status === 'cancelled' ? '#64748b' : '#dc2626')
                            }}>
                                {status === 'confirmed' ? 'Επιβεβαιωμένο' : (status === 'cancelled' ? 'Ακυρωμένο' : 'Εκκρεμεί')}
                            </span>
                        </div>

                        <div style={styles.grid}>
                            {/* Στήλη 1: Πελάτης & Ζώο */}
                            <div style={styles.infoBlock}>
                                <h3 style={styles.subTitle}><User size={20} /> Στοιχεία Ιδιοκτήτη</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Όνομα:</strong> {appointment.details?.ownerName || appointment.ownerName || '-'}</div>
                                    <div style={styles.row}><strong>Επώνυμο:</strong> {appointment.details?.ownerSurname || appointment.ownerSurname || '-'}</div>
                                </div>
                                <div style={styles.divider}></div>
                                <h3 style={styles.subTitle}><PawPrint size={20} /> Στοιχεία Κατοικιδίου</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Όνομα:</strong> {appointment.petName}</div>
                                    <div style={styles.row}><strong>Είδος:</strong> {translateSpecies(appointment.details?.petType || appointment.petType)}</div>
                                    <div style={styles.row}><strong>Microchip:</strong> {appointment.details?.petMicrochip || appointment.petMicrochip || '-'}</div>
                                </div>
                            </div>

                            {/* Στήλη 2: Επίσκεψη & Ιατρείο */}
                            <div style={styles.infoBlock}>
                                <h3 style={styles.subTitle}><Calendar size={20} /> Στοιχεία Επίσκεψης</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Ημερομηνία:</strong> {moment(appointment.start).format('DD/MM/YYYY')}</div>
                                    <div style={styles.row}><strong>Ώρα:</strong> {moment(appointment.start).format('HH:mm')} - {moment(appointment.end).format('HH:mm')}</div>
                                    <div style={styles.row}><strong>Υπηρεσία:</strong> {translateType(appointment.type || appointment.visitType)}</div>
                                </div>
                                <div style={styles.divider}></div>
                                <h3 style={styles.subTitle}><MapPin size={20} /> Στοιχεία Κτηνιατρείου</h3>
                                <div style={styles.dataGroup}>
                                    <div style={styles.row}><strong>Ιατρός:</strong> {user?.name} {user?.surname}</div>
                                    <div style={styles.row}><strong>Επωνυμία:</strong> {user?.vet_details?.clinic_name || '-'}</div>
                                    <div style={styles.row}><MapPin size={16} /> {user?.vet_details?.address_info?.street}, {user?.vet_details?.address_info?.city}</div>
                                    <div style={styles.row}><Phone size={16} /> {user?.phone}</div>
                                    <div style={styles.row}><Mail size={16} /> {user?.email}</div>
                                </div>
                            </div>
                        </div>

                        <div style={styles.divider}></div>
                        <div style={{ marginTop: '20px' }}>
                            <h3 style={styles.subTitle}><FileText size={20} /> Σχόλια / Σημειώσεις</h3>
                            <div style={styles.commentsBox}>
                                {appointment.details?.comments || appointment.comments || "Κανένα σχόλιο."}
                            </div>
                        </div>

                        <div style={styles.actions}>
                            {moment(appointment.end).isBefore(moment()) ? (
                                <div style={{ textAlign: 'center', color: '#6b7280', fontStyle: 'italic', fontSize: '1rem', width: '100%', padding: '10px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
                                    <strong>Ολοκληρώθηκε</strong><br />
                                    Το ραντεβού ανήκει στο παρελθόν και δεν μπορεί να τροποποιηθεί.
                                </div>
                            ) : status === 'cancelled' ? (
                                <button style={styles.deleteBtn} onClick={handleDelete}><Trash2 size={18} /> Οριστική Διαγραφή</button>
                            ) : (
                                <>
                                    {status === 'pending' && <button style={styles.confirmBtn} onClick={handleConfirm}><Check size={18} /> Επιβεβαίωση</button>}
                                    <button style={styles.rescheduleBtn} onClick={handleReschedule}><CalendarClock size={18} /> Επαναπρογραμματισμός</button>
                                    <button style={styles.cancelBtn} onClick={handleCancel}><X size={18} /> Ακύρωση Ραντεβού</button>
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
    backLink: { display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: '#0ea5e9', cursor: 'pointer', fontSize: '1rem', marginTop: '20px ' },
    detailCard: { backgroundColor: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', maxWidth: '900px', marginBottom: '20px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '30px' },
    title: { margin: 0, fontSize: '1.8rem', color: '#1f2937' },
    statusBadge: { padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px' },
    infoBlock: { display: 'flex', flexDirection: 'column', gap: '15px' },
    subTitle: { fontSize: '1.1rem', color: '#3b82f6', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 },
    dataGroup: { display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '10px' },
    row: { fontSize: '1rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '8px' },
    divider: { height: '1px', backgroundColor: '#eee', margin: '15px 0' },
    commentsBox: { backgroundColor: '#f9fafb', padding: '15px', borderRadius: '8px', color: '#555', fontStyle: 'italic', border: '1px dashed #ddd' },
    actions: { display: 'flex', gap: '15px', marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' },
    confirmBtn: { flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    cancelBtn: { flex: 1, backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    deleteBtn: { flex: 1, backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
    rescheduleBtn: { flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600' },
};

export default VetAppointmentDetailsPage;