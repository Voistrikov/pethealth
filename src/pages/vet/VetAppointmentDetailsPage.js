import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import moment from 'moment';
import 'moment/locale/el';
import { ChevronLeft, Check, X, Trash2, CalendarClock } from 'lucide-react';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const VetAppointmentDetailsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { appointment } = location.state || {};

  if (!appointment) return <div style={{padding:'40px'}}>Δεν βρέθηκε.</div>;

  const status = appointment.status || 'confirmed'; 

  // Handlers
  const handleConfirm = async () => {
      try {
          await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
              method: 'PATCH',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ status: 'confirmed' })
          });
          navigate('/vet/my-appointments');
      } catch (e) { alert("Σφάλμα"); }
  };

  const handleCancel = async () => {
      if(window.confirm("Ακύρωση ραντεβού;")) {
          try {
              await fetch(`http://localhost:5000/appointments/${appointment.id}`, {
                  method: 'PATCH', headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify({ status: 'cancelled' })
              });
              navigate('/vet/my-appointments');
          } catch(e) { alert("Σφάλμα"); }
      }
  };

  const handleDelete = async () => {
      if(window.confirm("Οριστική διαγραφή;")) {
          try {
              await fetch(`http://localhost:5000/appointments/${appointment.id}`, { method: 'DELETE' });
              navigate('/vet/my-appointments');
          } catch(e) { alert("Σφάλμα"); }
      }
  };

  const handleReschedule = () => {
      navigate('/vet/my-appointments', { state: { prefill: appointment } });
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: "/vet/my-appointments" }, { name: "Στοιχεία Ραντεβού", url: null }]} />
      <div className="dashboard-layout">
        <div className="sidebar-area"><VetNavbar /></div>
        <main className="dashboard-main" style={{ padding: '30px', marginLeft: '250px', width: '1220px', backgroundColor: '#f8f9fa' }}>
            
            <div style={{marginBottom:'20px'}}>
                <h1 style={{fontSize: '2.5rem', color: '#87CEEB'}}>Στοιχεία Ραντεβού</h1>
                <button onClick={() => navigate(-1)} style={styles.backLink}><ChevronLeft size={18}/> Επιστροφή</button>
            </div>

            <div style={styles.card}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #eee', paddingBottom:'10px', marginBottom:'20px'}}>
                    <h2 style={styles.cardHeader}>Ραντεβού</h2>
                    <span style={{
                        padding:'5px 12px', borderRadius:'15px', fontSize:'0.9rem', fontWeight:'bold', textTransform:'uppercase',
                        backgroundColor: status === 'confirmed' ? '#d1fae5' : (status === 'cancelled' ? '#fee2e2' : '#fef3c7'),
                        color: status === 'confirmed' ? '#065f46' : (status === 'cancelled' ? '#991b1b' : '#92400e')
                    }}>
                        {status === 'confirmed' ? 'Επιβεβαιωμένο' : (status === 'cancelled' ? 'Ακυρωμένο' : 'Εκκρεμεί')}
                    </span>
                </div>
                <div style={styles.section}>
                    <p><strong>Ιδιοκτήτης:</strong> {appointment.ownerSurname} {appointment.ownerName}</p>
                    <p><strong>Ζώο:</strong> {appointment.petName}</p>
                    <p><strong>Ημερομηνία:</strong> {moment(appointment.start).format('DD/MM/YYYY HH:mm')}</p>
                </div>
            </div>

            <div style={styles.actions}>
                {status === 'pending' && <button style={styles.confirmBtn} onClick={handleConfirm}><Check size={18}/> Επιβεβαίωση</button>}
                {status !== 'cancelled' ? (
                    <button style={styles.cancelBtn} onClick={handleCancel}><X size={18}/> Ακύρωση</button>
                ) : (
                    <button style={styles.deleteBtn} onClick={handleDelete}><Trash2 size={18}/> Οριστική Διαγραφή</button>
                )}
                <button style={styles.rescheduleBtn} onClick={handleReschedule}><CalendarClock size={18}/> Επαναπρογραμματισμός</button>
            </div>

        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    backLink: { display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: '#0ea5e9', cursor: 'pointer' },
    card: { backgroundColor: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', maxWidth: '600px', marginBottom:'20px' },
    cardHeader: { margin: 0, fontSize: '1.5rem', color: '#333' },
    section: { lineHeight: '1.8', fontSize: '1.1rem' },
    actions: { display: 'flex', gap: '15px', maxWidth: '600px' },
    confirmBtn: { flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontWeight:'600' },
    cancelBtn: { flex: 1, backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontWeight:'600' },
    deleteBtn: { flex: 1, backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontWeight:'600' },
    rescheduleBtn: { flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontWeight:'600' },
};

export default VetAppointmentDetailsPage;