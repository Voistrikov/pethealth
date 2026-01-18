import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import moment from 'moment';
import 'moment/locale/el';
import { ChevronLeft, X, Trash2, RefreshCw, Calendar, Clock, MapPin, User, Stethoscope } from 'lucide-react';
import '../../styles/SubPages.css';

const OwnerAppointmentDetailsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { appointment } = location.state || {};

  if (!appointment) {
      return <div style={{padding:'40px'}}>Δεν βρέθηκαν πληροφορίες ραντεβού.</div>;
  }

  const status = appointment.status || 'confirmed';

  // --- Handlers ---
  const handleCancel = async () => {
      if(window.confirm("Θέλετε να ακυρώσετε το ραντεβού;")) {
          try {
              await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                  method: 'PATCH',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify({ status: 'cancelled' })
              });
              navigate('/owner/my-appointments');
          } catch(e) { alert("Σφάλμα"); }
      }
  };

  const handleDelete = async () => {
      if(window.confirm("Οριστική διαγραφή;")) {
          try {
              await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'DELETE' });
              navigate('/owner/my-appointments');
          } catch(e) { alert("Σφάλμα"); }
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
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Ραντεβού", url: "/owner/my-appointments" }, { name: "Στοιχεία Ραντεβού", url: null }]} />
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        <main className="dashboard-main" style={{ padding: '30px 40px', marginLeft: '250px', maxWidth: '1200px' }}>
            
            <div style={{marginBottom:'20px'}}>
                <button onClick={() => navigate(-1)} style={styles.backLink}><ChevronLeft size={18}/> Επιστροφή</button>
            </div>

            <div style={styles.detailCard}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Λεπτομέρειες Ραντεβού</h1>
                    <span style={{
                        ...styles.statusBadge,
                        backgroundColor: status === 'pending' ? '#fef3c7' : (status === 'cancelled' ? '#fee2e2' : '#d1fae5'),
                        color: status === 'pending' ? '#d97706' : (status === 'cancelled' ? '#991b1b' : '#065f46')
                    }}>
                        {status === 'pending' ? 'Εκκρεμεί' : (status === 'cancelled' ? 'Ακυρωμένο' : 'Επιβεβαιωμένο')}
                    </span>
                </div>

                <div style={styles.grid}>
                    <div style={styles.infoBlock}>
                        <h3 style={styles.subTitle}>Πληροφορίες</h3>
                        <div style={styles.row}><Calendar size={18} color="#666"/> <span>{moment(appointment.start).format('dddd, DD MMMM YYYY')}</span></div>
                        <div style={styles.row}><Clock size={18} color="#666"/> <span>{moment(appointment.start).format('HH:mm')} - {moment(appointment.end).format('HH:mm')}</span></div>
                        <div style={styles.row}><MapPin size={18} color="#666"/> <span>PetCare Clinic, Λεωφ. Κύπρου 35</span></div>
                    </div>

                    <div style={styles.infoBlock}>
                        <h3 style={styles.subTitle}>Λεπτομέρειες</h3>
                        <div style={styles.row}><User size={18} color="#666"/> <span>Γιατρός: {appointment.details?.vetName || '-'}</span></div>
                        <div style={styles.row}><Stethoscope size={18} color="#666"/> <span>Τύπος: {appointment.typeLabel}</span></div>
                        <div style={styles.row}><span>Ασθενής: <strong>{appointment.petName}</strong></span></div>
                    </div>
                </div>

                <div style={styles.actions}>
                    {status !== 'cancelled' ? (
                        <>
                            <button onClick={handleReschedule} style={styles.btnReschedule}><RefreshCw size={18}/> Επαναπρογραμματισμός</button>
                            <button onClick={handleCancel} style={styles.btnCancel}><X size={18}/> Ακύρωση Ραντεβού</button>
                        </>
                    ) : (
                        <>
                            <button onClick={handleReschedule} style={styles.btnReschedule}><RefreshCw size={18}/> Επαναπρογραμματισμός</button>
                            <button onClick={handleDelete} style={styles.btnDelete}><Trash2 size={18}/> Διαγραφή από Ιστορικό</button>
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
    detailCard: { backgroundColor: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', maxWidth: '800px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '30px' },
    title: { margin: 0, fontSize: '1.8rem', color: '#1f2937' },
    statusBadge: { padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '40px' },
    subTitle: { fontSize: '1.2rem', color: '#374151', marginBottom: '15px', fontWeight: '600' },
    row: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#4b5563', fontSize: '1.05rem' },
    actions: { display: 'flex', gap: '15px', paddingTop: '20px', borderTop: '1px solid #eee' },
    btnReschedule: { flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    btnCancel: { flex: 1, backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    btnDelete: { flex: 1, backgroundColor: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb', padding: '14px', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
};

export default OwnerAppointmentDetailsPage;