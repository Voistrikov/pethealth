import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/el'; 
import { Calendar as CalendarIcon, Clock, MapPin, Syringe, AlertCircle, CheckCircle, Trash2, RefreshCw, Plus, Stethoscope, X } from 'lucide-react';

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

  // 1. Fetch Appointments & Reminders Logic
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:5000/appointments');
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.appointments || []);

        const myApps = list
            .filter(app => 
                String(app.ownerId) === String(user.id) || 
                (String(app.ownerId) === 'guest' && app.details?.ownerSurname === user.surname)
            )
            .map(app => {
                let typeLabel = 'Επίσκεψη';
                let colorClass = '#3b82f6'; 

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
                    status: app.status || 'confirmed',
                    petNameRaw: app.petName,
                    typeRaw: app.type
                };
            });
        
        const sortedApps = myApps.sort((a, b) => a.start - b.start);
        setAppointments(sortedApps);

        // Reminders Logic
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
                                const isFulfilled = performedDates.some(pDate => Math.abs(pDate.diff(nextDate, 'months', true)) <= 1.5);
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

  // Handlers
  const handleBookClick = (microchip = null) => {
      navigate(microchip ? `/owner/my-appointments/book-appointment/${microchip}` : `/owner/my-appointments/book-appointment`);
  };

  // Click on Card -> Go to Details
  const handleCardClick = (app) => {
      navigate(`/owner/my-appointments/${app.id}`, { state: { appointment: app } });
  };

  const handleCancel = async (id, e) => {
      e.stopPropagation(); // Αποφυγή ανοίγματος της κάρτας
      if(window.confirm("Θέλετε να ακυρώσετε το ραντεβού;")) {
          try {
            await fetch(`http://localhost:5000/appointments/${id}`, {
                method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({status: 'cancelled'})
            });
            setAppointments(prev => prev.map(a => a.id === id ? {...a, status: 'cancelled'} : a));
          } catch(e) { console.error(e); }
      }
  };

  const handleDelete = async (id, e) => {
      e.stopPropagation();
      if(window.confirm("Διαγραφή από το ιστορικό;")) {
          try {
            await fetch(`http://localhost:5000/appointments/${id}`, { method: 'DELETE' });
            setAppointments(prev => prev.filter(a => a.id !== id));
          } catch(e) { console.error(e); }
      }
  };

  const handleReschedule = (app, e) => {
      if (e) e.stopPropagation();
      navigate(`/owner/my-appointments/book-appointment`, { state: { vetId: app.vetId, petName: app.petName, rescheduleId: app.id } });
  };

  return (
    <div className="landing-container dashboard-bg">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Ραντεβού μου", url: null }]} />
      
      <div className="dashboard-layout">
        <div className="sidebar-area"><OwnerNavbar /></div>
        
        <main className="dashboard-main" style={{ padding: '30px 40px', marginLeft: '250px', maxWidth: '1200px' }}>
          
          <div style={{marginBottom: '30px', marginTop: '10px'}}>
             <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#87CEEB', margin: 0, fontFamily: 'Segoe UI' }}>
                τα Ραντεβού μου
             </h1>
          </div>

          {/* Hero Section */}
          <div style={styles.heroSection}>
              <div style={styles.heroContent}>
                  <div style={styles.heroIconBox}>
                      <Stethoscope size={32} color="white"/>
                  </div>
                  <div>
                      <h2 style={styles.heroTitle}>Χρειάζεστε Κτηνίατρο;</h2>
                      <p style={styles.heroSubtitle}>Κλείστε ραντεβού για εμβόλιο, εξέταση ή επέμβαση εύκολα και γρήγορα.</p>
                  </div>
              </div>
              <button onClick={() => handleBookClick()} style={styles.heroBookBtn}>
                  <Plus size={20} /> Κλείσε Ραντεβού Τώρα
              </button>
          </div>

          <div style={styles.gridContainer}>
            
            {/* Στήλη 1: Ραντεβού */}
            <div style={styles.column}>
                <h2 style={styles.sectionTitle}>
                    <CalendarIcon size={22} style={{marginRight: '10px', color:'#2D9CDB'}}/>
                    Προγραμματισμένα
                </h2>
                
                <div style={styles.listContainer}>
                    {appointments.length > 0 ? (
                        appointments.map((app, idx) => (
                            <div 
                                key={idx} 
                                style={{
                                    ...styles.card, 
                                    opacity: app.status === 'cancelled' ? 0.6 : 1,
                                    cursor: 'pointer' // Δείχνει ότι είναι clickable
                                }}
                                onClick={() => handleCardClick(app)} // Click για λεπτομέρειες
                            >
                                <div style={{...styles.cardLeftBorder, backgroundColor: app.status==='cancelled'?'#999':app.colorClass}}></div>
                                <div style={styles.cardContent}>
                                    <div style={styles.cardHeader}>
                                        <span style={{
                                            ...styles.badge, 
                                            backgroundColor: app.status==='pending'?'#fef3c7':(app.status==='cancelled'?'#fee2e2':app.colorClass+'20'),
                                            color: app.status==='pending'?'#d97706':(app.status==='cancelled'?'#991b1b':app.colorClass)
                                        }}>
                                            {app.status === 'pending' ? 'Εκκρεμεί' : (app.status === 'cancelled' ? 'Ακυρωμένο' : app.typeLabel)}
                                        </span>
                                        <span style={styles.dateText}>{moment(app.start).format('dddd, DD/MM')}</span>
                                    </div>
                                    
                                    <h3 style={{...styles.petName, textDecoration: app.status === 'cancelled' ? 'line-through' : 'none'}}>{app.petName}</h3>
                                    
                                    <div style={styles.timeRow}>
                                        <Clock size={16} color="#666"/>
                                        <span>{moment(app.start).format('HH:mm')} - {moment(app.end).format('HH:mm')}</span>
                                    </div>
                                    <div style={styles.locationRow}>
                                        <MapPin size={16} color="#666"/>
                                        <span>PetCare Clinic</span>
                                    </div>

                                    {/* Actions */}
                                    <div style={styles.cardActions}>
                                        {app.status !== 'cancelled' ? (
                                            <>
                                                {/* Προσθήκη Reschedule και στα ενεργά */}
                                                <button onClick={(e) => handleReschedule(app, e)} style={styles.textBtnReschedule}><RefreshCw size={14}/> Αλλαγή</button>
                                                <button onClick={(e) => handleCancel(app.id, e)} style={styles.textBtnCancel}><X size={14}/> Ακύρωση</button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={(e) => handleDelete(app.id, e)} style={styles.textBtnDelete}><Trash2 size={14}/> Διαγραφή</button>
                                                <button onClick={(e) => handleReschedule(app, e)} style={styles.textBtnReschedule}><RefreshCw size={14}/> Αλλαγή</button>
                                            </>
                                        )}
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

            {/* Στήλη 2: Εκκρεμότητες */}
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
                                            <div style={styles.iconBox}><Syringe size={20} color="#DC2626"/></div>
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
                                        <button onClick={() => handleBookClick(rem.microchip)} style={styles.actionBtn}>Κλείσε Ραντεβού</button>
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
    // Hero Styles
    heroSection: {
        backgroundColor: 'white', borderRadius: '16px', padding: '25px', marginBottom: '40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e5e7eb',
        background: 'linear-gradient(to right, #ffffff, #f0f9ff)'
    },
    heroContent: { display: 'flex', alignItems: 'center', gap: '20px' },
    heroIconBox: { 
        width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#3b82f6', 
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.3)'
    },
    heroTitle: { margin: 0, fontSize: '1.4rem', color: '#1f2937', fontWeight: '700' },
    heroSubtitle: { margin: '5px 0 0 0', color: '#6b7280', fontSize: '1rem' },
    heroBookBtn: { 
        backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '15px 30px', 
        borderRadius: '30px', fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer', 
        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)', transition: 'transform 0.2s',
        display: 'flex', alignItems: 'center', gap: '8px'
    },

    gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' },
    column: { display: 'flex', flexDirection: 'column', gap: '20px' },
    sectionTitle: { fontSize: '1.4rem', color: '#444', borderBottom: '2px solid #eee', paddingBottom: '10px', margin: 0, display: 'flex', alignItems: 'center' },
    listContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
    
    // Card Styles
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
    
    // Action Buttons
    textBtnCancel: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', display:'flex', alignItems:'center', gap:'5px' },
    textBtnDelete: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '0.9rem', display:'flex', alignItems:'center', gap:'5px' },
    textBtnReschedule: { background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '0.9rem', display:'flex', alignItems:'center', gap:'5px' },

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