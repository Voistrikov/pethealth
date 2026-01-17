import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, History, CheckCircle, AlertCircle, X, Check, Star } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import VetHistoryList from '../../components/owner/VetHistoryList';
import VetReviewForm from '../../components/owner/VetReviewForm';
import { useAuth } from '../../components/AuthContext';

const OwnerReviewsPage = () => {
  const { user } = useAuth();
  
  // Data States
  const [allVets, setAllVets] = useState([]);
  const [myReviews, setMyReviews] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  
  // UI States
  const [selectedVet, setSelectedVet] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const vetsRes = await fetch('http://localhost:5000/users?role=vet');
            const vetsData = await vetsRes.json();
            let doctors = [];
            if (Array.isArray(vetsData)) doctors = vetsData;
            else if (vetsData.users) doctors = vetsData.users.filter(u => u.role === 'vet');
            setAllVets(doctors);

            if (user) {
                const reviewsRes = await fetch(`http://localhost:5000/reviews?ownerId=${user.id}`);
                const reviewsData = await reviewsRes.json();
                setMyReviews(reviewsData);
            }
        } catch (err) {
            console.error(err);
            showStatus('error', 'Αποτυχία φόρτωσης δεδομένων.');
        } finally {
            setIsLoading(false);
        }
    };
    if (user) fetchData();
  }, [user]);

  const showStatus = (type, text) => {
      setStatusMsg({ type, text });
      setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleFormSubmit = async (formData) => {
      if (formData.nameDisplayType && formData.nameDisplayType !== user.nameDisplayType) {
          try {
              await fetch(`http://localhost:5000/users/${user.id}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ nameDisplayType: formData.nameDisplayType })
              });
          } catch(e) { console.error("Could not save preference", e); }
      }

      const payload = {
          vetId: selectedVet.id,
          ownerId: user.id,
          ownerName: formData.ownerName,
          stars: formData.stars,
          text: formData.text,
          date: new Date().toISOString().split('T')[0]
      };

      try {
          let res;
          if (editingReview) {
              res = await fetch(`http://localhost:5000/reviews/${editingReview.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...payload, id: editingReview.id })
              });
          } else {
              res = await fetch('http://localhost:5000/reviews', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
              });
          }

          if (res.ok) {
              const savedReview = await res.json();
              if (editingReview) {
                  setMyReviews(prev => prev.map(r => r.id === editingReview.id ? savedReview : r));
                  showStatus('success', "Η κριτική ενημερώθηκε!");
              } else {
                  setMyReviews(prev => [...prev, savedReview]);
                  showStatus('success', "Η αξιολόγηση καταχωρήθηκε!");
              }
              handleCancelForm();
          } else {
              showStatus('error', "Σφάλμα αποθήκευσης.");
          }
      } catch (err) {
          console.error(err);
          showStatus('error', "Σφάλμα σύνδεσης.");
      }
  };

  const handleCancelForm = () => {
      setSelectedVet(null);
      setEditingReview(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEdit = (review) => {
      const vet = allVets.find(v => v.id === review.vetId);
      if (!vet) return showStatus('error', "Δεν βρέθηκαν στοιχεία κτηνιάτρου.");
      setSelectedVet(vet);
      setEditingReview(review);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async (reviewId) => {
      try {
          const res = await fetch(`http://localhost:5000/reviews/${reviewId}`, { method: 'DELETE' });
          if (res.ok) {
              setMyReviews(prev => prev.filter(r => r.id !== reviewId));
              if (editingReview?.id === reviewId) handleCancelForm();
              showStatus('success', "Διαγράφηκε.");
          } else showStatus('error', "Αποτυχία.");
      } catch (err) { showStatus('error', "Σφάλμα."); } 
      finally { setDeleteConfirmId(null); }
  };

  const getVetName = (vetId) => {
      const vet = allVets.find(v => v.id === vetId);
      return vet ? `Δρ. ${vet.name} ${vet.surname}` : "Κτηνίατρος";
  };

  return (
    <div className="landing-container" style={styles.pageContainer}>
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "οι Αξιολογήσεις μου", url: null }]} />
      
      <div style={styles.dashboardLayout}>
        <div style={styles.sidebarArea}><OwnerNavbar /></div>
        
        <main style={styles.mainContent}>
            <h1 style={styles.pageTitle}>οι Αξιολογήσεις μου</h1>
            
            {statusMsg && (
                <div style={statusMsg.type === 'success' ? styles.successMsg : styles.errorMsg}>
                    {statusMsg.type === 'success' ? <CheckCircle size={18}/> : <AlertCircle size={18}/>}
                    {statusMsg.text}
                </div>
            )}

            {isLoading ? (
                <div style={{textAlign:'center', padding:'40px', color:'#666'}}>Φόρτωση...</div>
            ) : !selectedVet ? (
                <div style={styles.listContainer}>
                    <p style={styles.introText}>
                        Επιλέξτε έναν κτηνίατρο από το ιστορικό σας για να γράψετε νέα κριτική:
                    </p>
                    <VetHistoryList 
                        user={user}
                        allVets={allVets}
                        onSelect={(vet) => setSelectedVet(vet)}
                        selectedVetId={null}
                    />
                </div>
            ) : (
                <VetReviewForm 
                    vet={selectedVet}
                    user={user}
                    initialReview={editingReview}
                    onSubmit={handleFormSubmit}
                    onCancel={handleCancelForm}
                />
            )}

            {!isLoading && !selectedVet && (
                <div style={styles.myReviewsSection}>
                    <h2 style={styles.sectionTitle}><History size={22}/> Οι Αξιολογήσεις μου</h2>
                    
                    {myReviews.length === 0 ? (
                        <div style={styles.emptyState}>
                            <p style={{fontSize:'1.1rem', color:'#666'}}>Δεν υπάρχουν καταχωρημένες αξιολογήσεις.</p>
                        </div>
                    ) : (
                        <div style={styles.reviewsGrid}>
                            {myReviews.map(review => (
                                <div key={review.id} style={styles.myReviewCard}>
                                    <div style={styles.cardHeader}>
                                        <span style={styles.vetNameLabel}>{getVetName(review.vetId)}</span>
                                        <span style={styles.dateLabel}>{review.date}</span>
                                    </div>
                                    <div style={styles.starsRow}>
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} fill={i < review.stars ? "#fbbf24" : "none"} color={i < review.stars ? "#fbbf24" : "#ccc"} />
                                        ))}
                                    </div>
                                    
                                    {/* ΕΔΩ ΕΙΝΑΙ Η ΑΛΛΑΓΗ: Εμφανίζεται μόνο αν υπάρχει κείμενο */}
                                    {review.text && review.text.trim() !== "" && (
                                        <p style={styles.reviewText}>"{review.text}"</p>
                                    )}
                                    
                                    <div style={styles.cardActions}>
                                        {deleteConfirmId === review.id ? (
                                            <div style={styles.confirmActions}>
                                                <span style={{fontSize:'0.85rem'}}>Διαγραφή;</span>
                                                <button onClick={() => handleConfirmDelete(review.id)} style={styles.confirmDeleteBtn}><Check size={16}/></button>
                                                <button onClick={() => setDeleteConfirmId(null)} style={styles.cancelDeleteBtn}><X size={16}/></button>
                                            </div>
                                        ) : (
                                            <>
                                                <button onClick={() => handleStartEdit(review)} style={styles.editBtn}><Edit2 size={16}/> Επεξεργασία</button>
                                                <button onClick={() => setDeleteConfirmId(review.id)} style={styles.deleteBtn}><Trash2 size={16}/> Διαγραφή</button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

const styles = {
    pageContainer: { backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
    dashboardLayout: { display: 'flex', flex: 1 },
    sidebarArea: { width: '250px', flexShrink: 0 },
    mainContent: { maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '30px 20px', flex: 1, marginLeft: '20px', marginTop: '-10px' },
    pageTitle: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '0px', marginBottom: '10px', color: '#87CEEB' },
    introText: { fontSize: '1.1rem', color: '#555', marginBottom: '30px', lineHeight: '1.6' },
    listContainer: { animation: 'fadeIn 0.3s ease' },
    
    successMsg: { display:'flex', alignItems:'center', gap:'10px', padding:'15px', backgroundColor:'#dcfce7', color:'#166534', borderRadius:'8px', marginBottom:'20px' },
    errorMsg: { display:'flex', alignItems:'center', gap:'10px', padding:'15px', backgroundColor:'#fee2e2', color:'#991b1b', borderRadius:'8px', marginBottom:'20px' },

    myReviewsSection: { marginTop: '50px', borderTop: '2px solid #eee', paddingTop: '10px' },
    sectionTitle: { fontSize: '1.5rem', color: '#333', marginBottom: '20px', display:'flex', alignItems:'center', gap:'10px' },
    reviewsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
    myReviewCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #eee', display: 'flex', flexDirection: 'column' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
    vetNameLabel: { fontWeight: 'bold', color: '#0284c7', fontSize: '1.05rem' },
    dateLabel: { fontSize: '0.85rem', color: '#999' },
    starsRow: { display: 'flex', gap: '2px', marginBottom: '10px' },
    reviewText: { color: '#555', fontStyle: 'italic', marginBottom: '20px', flex: 1 },
    cardActions: { display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid #f0f0f0', minHeight: '45px' },
    
    editBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '8px', backgroundColor: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' },
    deleteBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '8px', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' },
    confirmActions: { flex:1, display:'flex', alignItems:'center', gap:'10px', animation:'fadeIn 0.2s' },
    confirmDeleteBtn: { padding: '8px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight:'bold' },
    cancelDeleteBtn: { padding: '8px 12px', backgroundColor: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    emptyState: { padding: '40px', textAlign: 'center', border: '1px dashed #ccc', borderRadius: '10px', backgroundColor: '#f9fafb' }
};

export default OwnerReviewsPage;