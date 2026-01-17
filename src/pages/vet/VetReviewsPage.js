import React, { useState, useEffect } from 'react';
import { Star, Search, Filter, ArrowUpDown } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import { useAuth } from '../../components/AuthContext';
import '../../styles/SubPages.css';

const VetReviewsPage = () => {
  const { user } = useAuth();
  
  // --- Data States ---
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Filter & Sort States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStar, setFilterStar] = useState('all'); // 'all', '5', '4', ...
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest', 'oldest'

  // 1. Φόρτωση Κριτικών
  useEffect(() => {
    const fetchReviews = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // Ζητάμε από το API μόνο τις κριτικές που αφορούν τον συγκεκριμένο κτηνίατρο (vetId)
        const res = await fetch(`http://localhost:5000/reviews?vetId=${user.id}`);
        const data = await res.json();
        setReviews(data);
      } catch (error) {
        console.error("Σφάλμα φόρτωσης κριτικών:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [user]);

  // 2. Επεξεργασία (Φιλτράρισμα & Ταξινόμηση)
  const getProcessedReviews = () => {
    let result = [...reviews];

    // Α. Φίλτρο Αναζήτησης (Όνομα ή Κείμενο)
    if (searchTerm.trim() !== '') {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(r => 
        (r.ownerName && r.ownerName.toLowerCase().includes(lowerTerm)) ||
        (r.text && r.text.toLowerCase().includes(lowerTerm))
      );
    }

    // Β. Φίλτρο Αστεριών
    if (filterStar !== 'all') {
      const stars = parseInt(filterStar);
      result = result.filter(r => r.stars === stars);
    }

    // Γ. Ταξινόμηση (Ημερομηνία)
    result.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  };

  const displayedReviews = getProcessedReviews();

  // 3. Υπολογισμός Στατιστικών
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.stars, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <div className="landing-container" style={styles.pageContainer}>
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "Οι Αξιολογήσεις μου", url: null }]} />
      
      <div style={styles.dashboardLayout}>
        {/* Sidebar */}
        <div style={styles.sidebarArea}><VetNavbar /></div>
        
        {/* Main Content */}
        <div style={styles.mainContent}>
          
          <div style={styles.headerFlex}>
            <h1 style={styles.pageTitle}>οι Αξιολογήσεις μου</h1>
            
            {/* Στατιστικά Κάρτα */}
            <div style={styles.statsCard}>
                <div style={styles.statsBigNumber}>
                    {averageRating} <Star size={24} fill="#fbbf24" color="#fbbf24" style={{marginLeft:'5px'}}/>
                </div>
                <div style={styles.statsLabel}>
                    Μέσος Όρος ({reviews.length} αξιολογήσεις)
                </div>
            </div>
          </div>

          {/* --- Filters Bar --- */}
          <div style={styles.filtersBar}>
            
            {/* Search Input */}
            <div style={styles.searchWrapper}>
                <Search size={18} color="#666" style={{position:'absolute', left:'10px'}}/>
                <input 
                    type="text" 
                    placeholder="Αναζήτηση..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={styles.searchInput}
                />
            </div>

            {/* Star Filter */}
            <div style={styles.filterGroup}>
                <Filter size={16} color="#555"/>
                <select 
                    value={filterStar} 
                    onChange={(e) => setFilterStar(e.target.value)}
                    style={styles.selectInput}
                >
                    <option value="all">Όλες οι βαθμολογίες</option>
                    <option value="5">5 Αστέρια</option>
                    <option value="4">4 Αστέρια</option>
                    <option value="3">3 Αστέρια</option>
                    <option value="2">2 Αστέρια</option>
                    <option value="1">1 Αστέρι</option>
                </select>
            </div>

            {/* Sort Order */}
            <div style={styles.filterGroup}>
                <ArrowUpDown size={16} color="#555"/>
                <select 
                    value={sortOrder} 
                    onChange={(e) => setSortOrder(e.target.value)}
                    style={styles.selectInput}
                >
                    <option value="newest">Νεότερες Πρώτα</option>
                    <option value="oldest">Παλαιότερες Πρώτα</option>
                </select>
            </div>

          </div>

          {/* --- Reviews List --- */}
          {isLoading ? (
             <div style={styles.loadingState}>Φόρτωση κριτικών...</div>
          ) : displayedReviews.length > 0 ? (
             <div style={styles.reviewsGrid}>
                {displayedReviews.map((review) => (
                    <div key={review.id} style={styles.reviewCard}>
                        {/* 1. Stars Header */}
                        <div style={styles.cardHeader}>
                            <div style={styles.starsRow}>
                                {[...Array(5)].map((_, i) => (
                                    <Star 
                                        key={i} 
                                        size={16} 
                                        fill={i < review.stars ? "#fbbf24" : "#e2e8f0"} 
                                        color={i < review.stars ? "#fbbf24" : "#cbd5e1"} 
                                    />
                                ))}
                                <span style={styles.ratingNumber}>{review.stars}/5</span>
                            </div>
                        </div>

                        {/* 2. Body Text (Εμφάνιση μόνο αν υπάρχει κείμενο) */}
                        {review.text && review.text.trim() !== "" && (
                            <div style={styles.cardBody}>
                                <p style={styles.reviewText}>"{review.text}"</p>
                            </div>
                        )}

                        {/* 3. Footer (Name & Date) */}
                        <div style={styles.cardFooter}>
                            <span style={styles.userName}>- {review.ownerName || "Ανώνυμος"}</span>
                            <span style={styles.dateText}>{review.date}</span>
                        </div>
                    </div>
                ))}
             </div>
          ) : (
             <div style={styles.emptyState}>
                <p>Δεν βρέθηκαν αξιολογήσεις με αυτά τα κριτήρια.</p>
             </div>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

// --- Styles ---
const styles = {
    pageContainer: { backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
    dashboardLayout: { display: 'flex', flex: 1 },
    sidebarArea: { width: '250px', flexShrink: 0 },
    mainContent: { maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '30px 20px', flex: 1, marginLeft: '10px', marginTop: '-20px' },
    
    headerFlex: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    pageTitle: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '10px', color: '#87CEEB' },
    
    // Stats Card
    statsCard: { backgroundColor: 'white', padding: '10px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 5px rgba(0,0,0,0.03)', textAlign:'right', marginTop: '35px', },
    statsBigNumber: { fontSize: '1.8rem', fontWeight: '800', color: '#333', display: 'flex', alignItems: 'center', justifyContent:'flex-end' },
    statsLabel: { fontSize: '0.9rem', color: '#64748b' },

    // Filters Bar
    filtersBar: { display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '25px', backgroundColor: 'white', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' },
    
    searchWrapper: { position: 'relative', flex: 2, minWidth: '250px', display: 'flex', alignItems: 'center' },
    searchInput: { width: '100%', padding: '10px 10px 10px 35px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none' },
    
    filterGroup: { flex: 1, minWidth: '180px', display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '10px', borderLeft: '1px solid #eee' },
    selectInput: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', cursor: 'pointer', outline:'none' },

    // Reviews Grid
    reviewsGrid: { display: 'flex', flexDirection:'column', gap: '20px' },
    
    // Review Card Style (Matching image)
    reviewCard: { backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 5px rgba(0,0,0,0.02)', padding: '20px', display:'flex', flexDirection:'column', gap:'15px' },
    
    cardHeader: { display: 'flex', alignItems: 'center' },
    starsRow: { display: 'flex', alignItems: 'center', gap: '4px' },
    ratingNumber: { marginLeft: '8px', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' },

    cardBody: { padding: '5px 0' },
    reviewText: { color: '#334155', fontStyle: 'italic', fontSize: '1.05rem', lineHeight: '1.5', margin: 0 },

    cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px', marginTop:'5px' },
    userName: { fontWeight: '700', color: '#1e293b', fontSize: '0.95rem' },
    dateText: { fontSize: '0.85rem', color: '#94a3b8' },

    loadingState: { textAlign: 'center', padding: '50px', color: '#666', fontSize: '1.1rem' },
    emptyState: { gridColumn: '1/-1', textAlign: 'center', padding: '50px', backgroundColor: '#fff', borderRadius: '12px', border: '2px dashed #e2e8f0', color: '#94a3b8' }
};

export default VetReviewsPage;