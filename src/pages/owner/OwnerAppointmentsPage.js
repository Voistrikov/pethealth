import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/el'; 
import { Calendar as CalendarIcon, Clock, MapPin, Syringe, AlertCircle, CheckCircle, Plus } from 'lucide-react';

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
  
  // State
  const [appointments, setAppointments] = useState([]);         
  const [vaccineReminders, setVaccineReminders] = useState([]); 

  // 1. Fetch Appointments (Ραντεβού)
  useEffect(() => {
    if (!user) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch('http://localhost:5000/appointments');
        const data = await res.json();

        const myApps = data
            .filter(app => 
                app.ownerId === user.id || 
                (app.ownerId === 'guest' && app.details?.ownerSurname === user.surname)
            )
            .map(app => {
                let typeLabel = 'Επίσκεψη';
                let colorClass = '#3b82f6'; // default blue

                switch (app.type) {
                    case 'vaccine': typeLabel = 'Εμβολιασμός'; colorClass='#3b82f6'; break;
                    case 'surgery': typeLabel = 'Επέμβαση'; colorClass='#22c55e'; break;
                    case 'exam': typeLabel = 'Εξέταση'; colorClass='#f97316'; break;
                    default: typeLabel = 'Επίσκεψη';
                }

                return {
                    ...app,
                    start: new Date(app.start),
                    end: new Date(app.end),
                    typeLabel,
                    colorClass,
                    // Κρατάμε raw πεδία για τον έλεγχο
                    petNameRaw: app.petName,
                    typeRaw: app.type
                };
            });
        
        // Ταξινόμηση: Πρώτα τα μελλοντικά, μετά τα παλιά
        const now = new Date();
        const sorted = myApps.sort((a, b) => a.start - b.start);
        
        // Κρατάμε μόνο τα μελλοντικά για τη λίστα (ή όλα αν θέλετε ιστορικό)
        const upcoming = sorted.filter(a => a.start >= now);
        
        setAppointments(upcoming);

      } catch (err) {
        console.error("Σφάλμα φόρτωσης ραντεβού:", err);
      }
    };

    fetchAppointments();
  }, [user]);

  // 2. Υπολογισμός Εμβολιασμών (με έλεγχο "έχει κλειστεί ραντεβού;")
  useEffect(() => {
    if (user?.owner_details?.pets && appointments) {
        const remindersList = [];      
        const now = moment();
        const oneMonthFromNow = moment().add(1, 'month');

        user.owner_details.pets.forEach(pet => {
            if (pet.medical_history?.vaccines) {
                
                // A. Ιστορικό εμβολιασμών (τι έχει γίνει)
                const performedDates = [];
                pet.medical_history.vaccines.forEach(vac => {
                    const d = moment(vac.date, ['DD/MM/YYYY', 'YYYY-MM-DD', 'DD MMMM YYYY'], 'el');
                    if (d.isValid()) performedDates.push(d);
                });

                // B. Έλεγχος Μελλοντικών Κρατήσεων (Αν έχει κλειστεί ραντεβού, δεν θέλουμε ειδοποίηση)
                const hasFutureBooking = appointments.some(app => 
                    app.petNameRaw === pet.name && 
                    app.typeRaw === 'vaccine'
                );

                if (hasFutureBooking) return; // Διαγραφή ειδοποίησης

                // C. Έλεγχος κάθε εγγραφής
                pet.medical_history.vaccines.forEach(vac => {
                    if (vac.next && vac.next !== '-') {
                        const nextDate = moment(vac.next, 'DD MMMM YYYY', 'el');
                        
                        if (nextDate.isValid()) {
                            // Έλεγχος αν καλύφθηκε από παλιό εμβόλιο (η λογική των μηνών)
                            const isFulfilled = performedDates.some(performedDate => {
                                const diffMonths = Math.abs(performedDate.diff(nextDate, 'months', true));
                                return diffMonths <= 1.5; 
                            });

                            if (!isFulfilled) {
                                const isOverdue = nextDate.isBefore(now, 'day');
                                
                                // Φίλτρο εμφάνισης (Ληξιπρόθεσμα ή Εντός μήνα)
                                if (isOverdue || nextDate.isSameOrBefore(oneMonthFromNow)) {
                                    remindersList.push({
                                        petName: pet.name,
                                        microchip: pet.microchip,
                                        product: vac.product,
                                        dateStr: vac.next,
                                        dateObj: nextDate,
                                        isOverdue: isOverdue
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
  }, [user, appointments]);

  const handleBookClick = (microchip = null) => {
      // Αν υπάρχει microchip, το περνάμε στο URL, αλλιώς πάμε σκέτο
      if (microchip) {
          navigate(`/owner/my-appointments/book-appointment/${microchip}`);
      } else {
          navigate(`/owner/my-appointments/book-appointment`);
      }
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Ραντεβού μου", url: null }]} />
      
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        
        <main className="dashboard-main" style={{ padding: '30px 40px', marginLeft: '250px', maxWidth: '1200px' }}>
          
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '30px', marginTop: '10px'}}>
             <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', margin: 0, fontFamily: 'Segoe UI' }}>
                τα Ραντεβού μου
             </h1>
             <button onClick={() => handleBookClick()} style={styles.mainBookBtn}>
                + Νέο Ραντεβού
             </button>
          </div>

          <div style={styles.gridContainer}>
            
            {/* ΣΤΗΛΗ 1: Προγραμματισμένα Ραντεβού */}
            <div style={styles.column}>
                <h2 style={styles.sectionTitle}>
                    <CalendarIcon size={22} style={{marginRight: '10px', color:'#2D9CDB'}}/>
                    Προγραμματισμένα
                </h2>
                
                <div style={styles.listContainer}>
                    {appointments.length > 0 ? (
                        appointments.map((app, idx) => (
                            <div key={idx} style={styles.card}>
                                <div style={{...styles.cardLeftBorder, backgroundColor: app.colorClass}}></div>
                                <div style={styles.cardContent}>
                                    <div style={styles.cardHeader}>
                                        <span style={{...styles.badge, backgroundColor: app.colorClass + '20', color: app.colorClass}}>
                                            {app.typeLabel}
                                        </span>
                                        <span style={styles.dateText}>
                                            {moment(app.start).format('dddd, DD MMMM YYYY')}
                                        </span>
                                    </div>
                                    <h3 style={styles.petName}>{app.petName}</h3>
                                    <div style={styles.timeRow}>
                                        <Clock size={16} color="#666"/>
                                        <span>{moment(app.start).format('HH:mm')} - {moment(app.end).format('HH:mm')}</span>
                                    </div>
                                    <div style={styles.locationRow}>
                                        <MapPin size={16} color="#666"/>
                                        <span>PetCare Clinic (Λεωφ. Κύπρου 35)</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={styles.emptyState}>
                            <CheckCircle size={40} color="#ccc" style={{marginBottom:'10px'}}/>
                            <p>Δεν υπάρχουν προγραμματισμένα ραντεβού.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* ΣΤΗΛΗ 2: Εκκρεμότητες / Εμβολιασμοί */}
            <div style={styles.column}>
                <h2 style={styles.sectionTitle}>
                    <AlertCircle size={22} style={{marginRight: '10px', color:'#DC2626'}}/>
                    Εκκρεμότητες
                </h2>

                <div style={styles.listContainer}>
                    {vaccineReminders.length > 0 ? (
                        vaccineReminders.map((rem, idx) => (
                            <div key={idx} style={styles.reminderCard}>
                                <div style={styles.reminderContent}>
                                    <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between'}}>
                                        <div style={{display:'flex', gap:'10px'}}>
                                            <div style={styles.iconBox}>
                                                <Syringe size={20} color="#DC2626"/>
                                            </div>
                                            <div>
                                                <h4 style={styles.remPetName}>{rem.petName}</h4>
                                                <p style={styles.remProduct}>{rem.product}</p>
                                            </div>
                                        </div>
                                        {rem.isOverdue && <span style={styles.overdueBadge}>ΕΚΠΡΟΘΕΣΜΟ</span>}
                                    </div>
                                    
                                    <div style={styles.remFooter}>
                                        <span style={{color: rem.isOverdue ? '#DC2626' : '#555', fontSize: '0.9rem'}}>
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
                            <CheckCircle size={40} color="#27AE60" style={{marginBottom:'10px'}}/>
                            <p>Όλα εντάξει! Δεν υπάρχουν εκκρεμότητες.</p>
                        </div>
                    )}
                </div>
            </div>

          </div>

        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    mainBookBtn: { backgroundColor: '#2D9CDB', color: 'white', border: 'none', borderRadius: '30px', padding: '12px 25px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px rgba(45, 156, 219, 0.3)', transition: 'transform 0.2s' },
    gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' },
    column: { display: 'flex', flexDirection: 'column', gap: '20px' },
    sectionTitle: { fontSize: '1.4rem', color: '#444', borderBottom: '2px solid #eee', paddingBottom: '10px', margin: 0, display: 'flex', alignItems: 'center' },
    listContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
    
    // Card Styles (Appointments)
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', border: '1px solid #f0f0f0' },
    cardLeftBorder: { width: '6px' },
    cardContent: { padding: '20px', flex: 1 },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' },
    dateText: { fontSize: '0.9rem', color: '#888', fontWeight: '500' },
    petName: { margin: '0 0 10px 0', fontSize: '1.2rem', color: '#333' },
    timeRow: { display: 'flex', alignItems: 'center', gap: '8px', color: '#555', fontSize: '0.95rem', marginBottom: '5px' },
    locationRow: { display: 'flex', alignItems: 'center', gap: '8px', color: '#888', fontSize: '0.85rem' },

    // Reminder Styles
    reminderCard: { backgroundColor: '#fff5f5', borderRadius: '12px', border: '1px solid #fed7d7', padding: '15px' },
    reminderContent: { display: 'flex', flexDirection: 'column', gap: '15px' },
    iconBox: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    remPetName: { margin: 0, fontSize: '1.1rem', color: '#333' },
    remProduct: { margin: 0, fontSize: '0.9rem', color: '#666' },
    overdueBadge: { backgroundColor: '#DC2626', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', height: 'fit-content' },
    remFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #fee2e2', paddingTop: '10px' },
    actionBtn: { backgroundColor: '#DC2626', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' },

    emptyState: { padding: '40px', textAlign: 'center', color: '#888', backgroundColor: '#f9fafb', borderRadius: '12px', border: '2px dashed #eee' }
};

export default OwnerAppointmentsPage;