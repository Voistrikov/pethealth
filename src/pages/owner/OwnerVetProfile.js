import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Star, Search, Filter, ArrowUpDown } from 'lucide-react'; // Νέα imports
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import defaultImage from '../../assets/default_user.png';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import usersData from '../../data/users.json';

// --- Fix Leaflet Icons ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const getCoordinates = (city) => {
    const normalizeCity = city?.toLowerCase().trim();
    switch (normalizeCity) {
        case 'αργυρούπολη': return [37.9050, 23.7420];
        case 'αθήνα': return [37.9838, 23.7275];
        case 'θεσσαλονίκη': return [40.6401, 22.9444];
        case 'άλιμος': return [37.9100, 23.7200];
        case 'γλυφάδα': return [37.8650, 23.7500];
        case 'κηφισιά': return [38.0742, 23.8110];
        case 'περιστέρι': return [38.0167, 23.6833];
        case 'χολαργός': return [38.0000, 23.7950];
        case 'καλαμαριά': return [40.5833, 22.9500];
        default: return [37.9838, 23.7275];
    }
};

const translateDay = (day) => {
    const days = { monday: 'Δευτέρα', tuesday: 'Τρίτη', wednesday: 'Τετάρτη', thursday: 'Πέμπτη', friday: 'Παρασκευή', saturday: 'Σάββατο', sunday: 'Κυριακή' };
    return days[day] || day;
};

const getCurrentDayKey = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
};

const OwnerVetProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vet, setVet] = useState(null);
    const [reviews, setReviews] = useState([]);
    
    // --- States for Review Filtering ---
    const [reviewSearch, setReviewSearch] = useState('');
    const [reviewFilterStar, setReviewFilterStar] = useState('all');
    const [reviewSort, setReviewSort] = useState('newest');

    const [isSmallBookHovered, setIsSmallBookHovered] = useState(false);
    const [isBackHovered, setIsBackHovered] = useState(false);
    const [isBookHovered, setIsBookHovered] = useState(false);

    useEffect(() => {
        const foundVet = usersData.users.find(u => u.id === id && u.role === 'vet');
        setVet(foundVet);
    }, [id]);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const res = await fetch(`http://localhost:5000/reviews?vetId=${id}`);
                const data = await res.json();
                setReviews(data);
            } catch (err) {
                console.error("Σφάλμα φόρτωσης κριτικών:", err);
            }
        };
        if (id) fetchReviews();
    }, [id]);

    if (!vet) {
        return <div style={{ padding: '20px', textAlign: 'center', marginTop: '100px' }}>Φόρτωση προφίλ...</div>;
    }

    const handleBookClick = () => {
        navigate('/owner/my-appointments/book-appointment', { state: { vetId: vet.id } });
    };

    // --- Filter & Sort Logic for Reviews ---
    const getFilteredReviews = () => {
        let result = [...reviews];

        // 1. Search
        if (reviewSearch.trim() !== '') {
            const term = reviewSearch.toLowerCase();
            result = result.filter(r => 
                (r.ownerName && r.ownerName.toLowerCase().includes(term)) ||
                (r.text && r.text.toLowerCase().includes(term))
            );
        }

        // 2. Star Filter
        if (reviewFilterStar !== 'all') {
            const stars = parseInt(reviewFilterStar);
            result = result.filter(r => r.stars === stars);
        }

        // 3. Sort
        result.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return reviewSort === 'newest' ? dateB - dateA : dateA - dateB;
        });

        return result;
    };

    const displayedReviews = getFilteredReviews();
    const averageRating = reviews.length > 0 
        ? (reviews.reduce((acc, curr) => acc + curr.stars, 0) / reviews.length).toFixed(1) 
        : "-";

    const details = vet.vet_details || {};
    const address = details.address_info || {};
    const education = details.education || {};
    const operatingHours = details.operating_hours || {};
    const specialties = details.specialties || [];

    const fullName = `${vet.name} ${vet.surname}`;
    const city = address.city || 'Αθήνα';
    const position = getCoordinates(city);
    const fullAddress = [address.street, address.city, address.zip].filter(Boolean).join(', ') || "Διεύθυνση μη διαθέσιμη";
    const currentDay = getCurrentDayKey();

    return (
        <div className="landing-container" style={styles.pageContainer}>
            <Header />
            <Breadcrumb
                paths={[
                    { name: "Ιδιοκτήτης", url: "/owner" },
                    { name: "Τα Ραντεβού μου", url: "/owner/my-appointments" },
                    { name: "Αναζήτηση Κτηνιάτρου", url: "/owner/my-appointments/find-vet" },
                    { name: fullName, url: null }
                ]}
            />
            <VetNavbar />

            <div style={styles.mainContent}>
                <h1 style={styles.pageTitle}>{"Δρ. " + fullName || "Προφίλ Κτηνιάτρου"}</h1>

                {/* Section 1: Info */}
                <div style={styles.sectionCard}>
                    <div style={styles.headerRow}>
                        <h2 style={styles.sectionTitle}>Προσωπικά Στοιχεία</h2>
                        <button
                            style={{...styles.bookBtnSmall, ...(isSmallBookHovered ? styles.bookBtnSmallHover : {})}}
                            onMouseEnter={() => setIsSmallBookHovered(true)}
                            onMouseLeave={() => setIsSmallBookHovered(false)}
                            onClick={handleBookClick}
                        >
                            Κλείσε Ραντεβού
                        </button>
                    </div>

                    <div style={styles.personalInfoContainer}>
                        <div style={styles.avatarWrapper}>
                            <img
                                src={vet.avatar || defaultImage}
                                alt={fullName}
                                style={styles.avatar}
                                onError={(e) => { e.target.onerror = null; e.target.src = defaultImage; }}
                            />
                        </div>

                        <div style={styles.infoTextWrapper}>
                            <h3 style={styles.vetName}>Δρ. {fullName}</h3>
                            <p style={styles.vetTitle}>{education.title || "Κτηνίατρος"}</p>
                            
                            {/* Rating Display */}
                            <div style={{display:'flex', alignItems:'center', gap:'5px', marginBottom:'10px'}}>
                                <Star size={20} fill="#fbbf24" color="#fbbf24" />
                                <span style={{fontWeight:'bold', fontSize:'1.1rem'}}>{averageRating}</span>
                                <span style={{color:'#666'}}>({reviews.length} κριτικές)</span>
                            </div>

                            {specialties.length > 0 && (
                                <div style={styles.specialtiesContainer}>
                                    {specialties.map((spec, index) => (
                                        <span key={index} style={styles.specialtyBadge}>{spec}</span>
                                    ))}
                                </div>
                            )}
                            {education.start_year && (<p style={styles.detailRow}><strong>Έτος έναρξης:</strong> {education.start_year}</p>)}
                            {details.description && (<div style={styles.bioBox}><em>"{details.description}"</em></div>)}
                        </div>
                    </div>
                </div>

                {/* Section 2: Clinic & Map */}
                <div style={styles.clinicSection}>
                    <div style={styles.sectionCardEqualHeight}>
                        <h2 style={styles.sectionTitle}>Στοιχεία Ιατρείου</h2>
                        <div style={styles.clinicDetails}>
                            <h3 style={styles.clinicName}>{details.clinic_name || "Ιδιωτικό Ιατρείο"}</h3>
                            <p style={styles.addressText}><svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>{fullAddress}</p>
                            <div style={styles.contactInfo}>
                                <p><strong>Τηλέφωνο:</strong> {vet.phone || "Μη διαθέσιμο"}</p>
                                <p><strong>Email:</strong> {vet.email}</p>
                            </div>
                            <div style={styles.hoursContainer}>
                                <strong>Ωράριο Λειτουργίας:</strong>
                                <table style={styles.hoursTable}>
                                    <tbody>
                                        {Object.entries(operatingHours).map(([day, slots]) => {
                                            const isToday = day === currentDay;
                                            return (
                                                <tr key={day} style={isToday ? styles.todayRow : {}}>
                                                    <td style={isToday ? styles.dayCellToday : styles.dayCell}>{translateDay(day)} {isToday && <span style={styles.todayBadge}>(Σήμερα)</span>}</td>
                                                    <td style={isToday ? styles.timeCellToday : styles.timeCell}>{slots && slots.length > 0 ? slots.map(s => `${s.start} - ${s.end}`).join(', ') : <span style={{ color: '#999' }}>Κλειστά</span>}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div style={styles.mapCardEqualHeight}>
                        <MapContainer center={position} zoom={14} style={{ height: "100%", width: "100%", borderRadius: "12px", minHeight: "100%" }}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap'/>
                            <Marker position={position}><Popup>{details.clinic_name}</Popup></Marker>
                        </MapContainer>
                    </div>
                </div>

                {/* --- Section 3: Reviews with Filters --- */}
                <div style={styles.sectionCardReviews}>
                    <h2 style={styles.sectionTitle}>Αξιολογήσεις Πελατών</h2>
                    
                    {/* Review Filters Bar */}
                    <div style={styles.reviewFilters}>
                        <div style={styles.searchWrapper}>
                            <Search size={16} color="#666" style={{position:'absolute', left:'10px'}}/>
                            <input 
                                type="text" 
                                placeholder="Αναζήτηση..." 
                                value={reviewSearch}
                                onChange={(e) => setReviewSearch(e.target.value)}
                                style={styles.searchInput}
                            />
                        </div>
                        <div style={styles.filterGroup}>
                            <Filter size={16} color="#555"/>
                            <select value={reviewFilterStar} onChange={(e) => setReviewFilterStar(e.target.value)} style={styles.selectInput}>
                                <option value="all">Όλες</option>
                                <option value="5">5 Αστέρια</option>
                                <option value="4">4 Αστέρια</option>
                                <option value="3">3 Αστέρια</option>
                            </select>
                        </div>
                        <div style={styles.filterGroup}>
                            <ArrowUpDown size={16} color="#555"/>
                            <select value={reviewSort} onChange={(e) => setReviewSort(e.target.value)} style={styles.selectInput}>
                                <option value="newest">Νεότερες</option>
                                <option value="oldest">Παλαιότερες</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.reviewsContainer}>
                        {displayedReviews.length > 0 ? (
                            displayedReviews.map(review => (
                                <div key={review.id} style={styles.reviewItem}>
                                    <div style={styles.stars}>
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={16} fill={i < review.stars ? "#fbbf24" : "none"} color={i < review.stars ? "#fbbf24" : "#ccc"} style={{marginRight:'2px'}}/>
                                        ))}
                                        <span style={{marginLeft:'8px', fontSize:'0.9rem', color:'#555', fontWeight:'bold'}}>{review.stars}/5</span>
                                    </div>
                                    {review.text && review.text.trim() !== "" && (
                                        <p style={{fontStyle:'italic', color:'#444'}}>"{review.text}"</p>
                                    )}
                                    <div style={styles.reviewFooter}>
                                        <span style={styles.reviewAuthor}>- {review.ownerName || "Ανώνυμος"}</span>
                                        <span style={styles.reviewDate}>{review.date}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{color:'#666', fontStyle:'italic', padding:'20px', textAlign:'center'}}>Δεν βρέθηκαν αξιολογήσεις με αυτά τα κριτήρια.</p>
                        )}
                    </div>
                </div>

                <div style={styles.actionButtons}>
                    <button style={{...styles.backBtn, ...(isBackHovered ? styles.backBtnHover : {})}} onMouseEnter={() => setIsBackHovered(true)} onMouseLeave={() => setIsBackHovered(false)} onClick={() => navigate(-1)}>Πίσω</button>
                    <button style={{...styles.bookBtn, ...(isBookHovered ? styles.bookBtnHover : {})}} onMouseEnter={() => setIsBookHovered(true)} onMouseLeave={() => setIsBookHovered(false)} onClick={handleBookClick}>Κλείσε Ραντεβού</button>
                </div>
            </div>
            <Footer />
        </div>
    );
};

const styles = {
    pageContainer: { minHeight: '100vh', backgroundColor: '#f8f9fa', display: 'flex', flexDirection: 'column' },
    mainContent: { maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '30px 20px', flex: 1, marginLeft: '260px', marginTop: '-10px' },
    pageTitle: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '10px', color: '#87CEEB' },
    
    sectionCard: { backgroundColor: '#ffffff', borderRadius: '16px', padding: '30px', marginBottom: '30px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f0f2f5' },
    clinicSection: { display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '15px', alignItems: 'stretch' },
    sectionCardEqualHeight: { flex: 1, minWidth: '350px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f0f2f5', display: 'flex', flexDirection: 'column' },
    mapCardEqualHeight: { flex: 1, minWidth: '350px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f0f2f5', minHeight: '450px', zIndex: 0 },
    
    // Reviews Section Styles
    sectionCardReviews: { backgroundColor: '#ffffff', borderRadius: '16px', padding: '30px', marginBottom: '30px', marginTop: '30px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f0f2f5' },
    
    // Filters Bar in Reviews
    reviewFilters: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', alignItems:'center', borderBottom: '1px solid #eee', paddingBottom: '15px' },
    searchWrapper: { position: 'relative', flex: 2, minWidth: '200px', display: 'flex', alignItems: 'center' },
    searchInput: { width: '100%', padding: '8px 8px 8px 30px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none' },
    filterGroup: { display: 'flex', alignItems: 'center', gap: '5px' },
    selectInput: { padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white', cursor: 'pointer', outline:'none', fontSize: '0.9rem' },

    reviewsContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
    reviewItem: { padding: '20px', backgroundColor: '#f9fafb', borderRadius: '12px', border: '1px solid #e2e8f0' },
    stars: { display:'flex', alignItems:'center', marginBottom: '10px' },
    reviewFooter: { display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'10px', borderTop:'1px solid #eee', paddingTop:'8px'},
    reviewAuthor: { fontSize: '0.9rem', color: '#334155', fontWeight: '700' },
    reviewDate: { fontSize: '0.8rem', color: '#94a3b8' },

    headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' },
    sectionTitle: { fontSize: '1.4rem', color: '#3d8b70', margin: 0, borderBottom: 'none', marginBottom: '10px', },
    bookBtnSmall: { padding: '10px 20px', backgroundColor: '#0ea5e9', border: 'none', borderRadius: '6px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem', transition: 'background-color 0.2s' },
    bookBtnSmallHover: { backgroundColor: '#0284c7' },
    personalInfoContainer: { display: 'flex', gap: '40px', alignItems: 'flex-start', flexWrap: 'wrap' },
    avatarWrapper: { flex: '0 0 200px' },
    avatar: { width: '200px', height: '200px', borderRadius: '20px', objectFit: 'cover', boxShadow: '0 8px 16px rgba(0,0,0,0.1)', border: '3px solid #f0f9ff' },
    infoTextWrapper: { flex: 1, minWidth: '300px' },
    vetName: { fontSize: '2rem', color: '#1e293b', marginBottom: '5px', marginTop: 0 },
    vetTitle: { fontSize: '1.1rem', color: '#64748b', marginBottom: '10px', fontWeight: '500' },
    specialtiesContainer: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' },
    specialtyBadge: { backgroundColor: '#e0f2fe', color: '#0284c7', padding: '5px 12px', borderRadius: '15px', fontSize: '0.85rem', fontWeight: '600', border: '1px solid #bae6fd' },
    detailRow: { marginBottom: '10px', color: '#334155' },
    bioBox: { marginTop: '20px', padding: '15px', backgroundColor: '#f0fdf4', borderRadius: '8px', color: '#166534', borderLeft: '4px solid #3d8b70', fontStyle: 'italic' },
    clinicDetails: { color: '#334155' },
    clinicName: { fontSize: '1.5rem', marginBottom: '10px', color: '#1e293b' },
    addressText: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '20px' },
    icon: { width: '20px', height: '20px', color: '#3d8b70' },
    contactInfo: { marginBottom: '20px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' },
    hoursContainer: { marginTop: '20px' },
    hoursTable: { width: '100%', marginTop: '10px', borderCollapse: 'collapse' },
    dayCell: { padding: '8px 0', fontWeight: '500', color: '#64748b', width: '120px', borderBottom: '1px solid #f1f5f9' },
    timeCell: { padding: '8px 0', color: '#334155', borderBottom: '1px solid #f1f5f9' },
    todayRow: { backgroundColor: '#f0f9ff' },
    dayCellToday: { padding: '8px 0 8px 10px', fontWeight: '700', color: '#0284c7', width: '120px', borderBottom: '1px solid #bae6fd' },
    timeCellToday: { padding: '8px 0', color: '#0284c7', fontWeight: '700', borderBottom: '1px solid #bae6fd' },
    todayBadge: { fontSize: '0.75rem', marginLeft: '5px', color: '#0ea5e9', fontWeight: 'normal' },
    actionButtons: { display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingBottom: '20px' },
    backBtn: { padding: '14px 30px', backgroundColor: '#ffffff', border: '2px solid #cbd5e1', borderRadius: '10px', color: '#475569', fontWeight: '600', cursor: 'pointer', fontSize: '1rem', transition: 'all 0.2s' },
    backBtnHover: { backgroundColor: '#f1f5f9', color: '#1e293b', borderColor: '#94a3b8' },
    bookBtn: { padding: '14px 40px', backgroundColor: '#0ea5e9', border: 'none', borderRadius: '10px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' },
    bookBtnHover: { backgroundColor: '#0284c7', transform: 'translateY(-2px)' }
};

export default OwnerVetProfile;