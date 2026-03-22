import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Star } from 'lucide-react'; // Import Star

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import VetCard from '../../components/VetCard'; 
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

// --- Mock Geocoding ---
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

// --- Helper: Υπολογισμός Μέσου Όρου Αξιολόγησης ---
const getVetRating = (vetId) => {
    // Ψάχνουμε στα reviews του JSON
    const vetReviews = usersData.reviews ? usersData.reviews.filter(r => r.vetId === vetId) : [];
    if (!vetReviews || vetReviews.length === 0) return 0;
    
    const sum = vetReviews.reduce((acc, r) => acc + r.stars, 0);
    return sum / vetReviews.length;
};

const locationOptions = [
  "Αθήνα", "Θεσσαλονίκη", "Αργυρούπολη", "Γλυφάδα", "Κηφισιά", 
  "Περιστέρι", "Χολαργός", "Καλαμαριά", "Άλιμος"
];
const specialtyOptions = [
  "Κτηνίατρος", "Χειρουργική", "Οδοντίατρος", "Παθολογία"
];

const OwnerFindVetPage = () => {
  const [vets, setVets] = useState([]);
  
  // --- States Φίλτρων ---
  const [locationFilter, setLocationFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [showLocationSelect, setShowLocationSelect] = useState(false);
  const [showSpecialtySelect, setShowSpecialtySelect] = useState(false);
  const [dayFilter, setDayFilter] = useState('');
  const [timeFilter, setTimeFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('0'); // Νέο φίλτρο βαθμολογίας
  
  const [clearBtnHover, setClearBtnHover] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4; 

  useEffect(() => {
    const vetUsers = usersData.users.filter(user => user.role === 'vet');
    setVets(vetUsers);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [locationFilter, specialtyFilter, dayFilter, timeFilter, ratingFilter]);

  // --- Λογική Φιλτραρίσματος ---
  const filteredVets = vets.filter(vet => {
    const details = vet.vet_details || {};
    const address = details.address_info || {};
    const ops = details.operating_hours || {};

    const city = address.city?.toLowerCase() || '';
    const matchesLocation = locationFilter === '' || city.includes(locationFilter.toLowerCase());

    const specialties = details.specialties || [];
    const title = details.education?.title || '';
    const matchesSpecialty = specialtyFilter === '' || 
      specialties.some(s => s.toLowerCase().includes(specialtyFilter.toLowerCase())) ||
      title.toLowerCase().includes(specialtyFilter.toLowerCase());

    const matchesDay = dayFilter === '' || (ops[dayFilter] && ops[dayFilter].length > 0);

    let matchesTime = true;
    if (timeFilter !== '') {
        if (dayFilter !== '') {
            const slots = ops[dayFilter] || [];
            matchesTime = slots.some(slot => timeFilter >= slot.start && timeFilter <= slot.end);
        } else {
            const allDays = Object.values(ops);
            matchesTime = allDays.some(daySlots => 
                daySlots.some(slot => timeFilter >= slot.start && timeFilter <= slot.end)
            );
        }
    }

    // Φίλτρο Βαθμολογίας
    const avgRating = getVetRating(vet.id);
    const minRating = parseInt(ratingFilter);
    const matchesRating = minRating === 0 || avgRating >= minRating;

    return matchesLocation && matchesSpecialty && matchesDay && matchesTime && matchesRating;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentVets = filteredVets.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredVets.length / itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleClearFilters = () => {
      setLocationFilter('');
      setSpecialtyFilter('');
      setDayFilter('');
      setTimeFilter('');
      setRatingFilter('0');
  };

  return (
    <div className="landing-container" style={styles.pageContainer}>
      <Header />
      <Breadcrumb 
        paths={[
          { name: "Ιδιοκτήτης", url: "/owner" }, 
          { name: "Τα Ραντεβού μου", url: "/owner/my-appointments" },
          { name: "Αναζήτηση Κτηνιάτρου", url: null }
        ]} 
      />
      <VetNavbar />

      <div style={styles.mainContent}>
        
        {/* Στήλη Λίστας */}
        <div style={styles.listColumn} id="list-top">
          <h1 style={styles.title}>Αναζήτηση Κτηνιάτρου</h1>
          
          {/* --- Περιοχή Φίλτρων --- */}
          <div style={styles.filtersContainer}>
            
            <div style={{...styles.filterGroup, position: 'relative'}}>
                <label style={styles.label}>Πόλη / Περιοχή</label>
                <input 
                  type="text"
                  value={locationFilter} 
                  onChange={(e) => {
                    setLocationFilter(e.target.value);
                    setShowLocationSelect(true);
                  }}
                  onFocus={() => setShowLocationSelect(true)}
                  onBlur={() => setTimeout(() => setShowLocationSelect(false), 200)}
                  placeholder="Πόλη ή περιοχή..." 
                  style={styles.input}
                />
                <div style={{...styles.customDropdown, display: showLocationSelect ? 'block' : 'none'}}>
                  {locationOptions.filter(loc => loc.toLowerCase().includes(locationFilter.toLowerCase())).length > 0 ? (
                    locationOptions
                      .filter(loc => loc.toLowerCase().includes(locationFilter.toLowerCase()))
                      .map((loc, idx) => (
                        <div 
                          key={idx} 
                          style={styles.dropdownItem} 
                          onMouseDown={() => {
                            setLocationFilter(loc);
                            setShowLocationSelect(false);
                          }}
                        >
                          {loc}
                        </div>
                      ))
                  ) : (
                    <div style={{...styles.dropdownItem, color: '#aaa'}}>Δεν βρέθηκαν αποτελέσματα</div>
                  )}
                </div>
            </div>

            <div style={{...styles.filterGroup, position: 'relative'}}>
                <label style={styles.label}>Ειδικότητα</label>
                <input 
                  type="text"
                  value={specialtyFilter} 
                  onChange={(e) => {
                    setSpecialtyFilter(e.target.value);
                    setShowSpecialtySelect(true);
                  }}
                  onFocus={() => setShowSpecialtySelect(true)}
                  onBlur={() => setTimeout(() => setShowSpecialtySelect(false), 200)}
                  placeholder="Ειδικότητα..." 
                  style={styles.input}
                />
                <div style={{...styles.customDropdown, display: showSpecialtySelect ? 'block' : 'none'}}>
                  {specialtyOptions.filter(spec => spec.toLowerCase().includes(specialtyFilter.toLowerCase())).length > 0 ? (
                    specialtyOptions
                      .filter(spec => spec.toLowerCase().includes(specialtyFilter.toLowerCase()))
                      .map((spec, idx) => (
                        <div 
                          key={idx} 
                          style={styles.dropdownItem} 
                          onMouseDown={() => {
                            setSpecialtyFilter(spec);
                            setShowSpecialtySelect(false);
                          }}
                        >
                          {spec}
                        </div>
                      ))
                  ) : (
                    <div style={{...styles.dropdownItem, color: '#aaa'}}>Δεν βρέθηκαν αποτελέσματα</div>
                  )}
                </div>
            </div>

            <div style={styles.filterGroup}>
                <label style={styles.label}>Ημερομηνία</label>
                <select value={dayFilter} onChange={(e) => setDayFilter(e.target.value)} style={styles.select}>
                  <option value="">Οποιαδήποτε μέρα</option>
                  <option value="monday">Δευτέρα</option>
                  <option value="tuesday">Τρίτη</option>
                  <option value="wednesday">Τετάρτη</option>
                  <option value="thursday">Πέμπτη</option>
                  <option value="friday">Παρασκευή</option>
                  <option value="saturday">Σάββατο</option>
                  <option value="sunday">Κυριακή</option>
                </select>
            </div>

            {/* --- ΝΕΟ ΦΙΛΤΡΟ: Βαθμολογία --- */}
            <div style={styles.filterGroup}>
                <label style={styles.label}>Αξιολόγηση</label>
                <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} style={styles.select}>
                  <option value="0">Όλες</option>
                  <option value="5">5 Αστέρια</option>
                  <option value="4">4+ Αστέρια</option>
                  <option value="3">3+ Αστέρια</option>
                </select>
            </div>

            <div style={styles.filterGroup}>
                <label style={styles.label}>Ώρα</label>
                <input type="time" value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} style={styles.input}/>
            </div>

            <div style={styles.filterGroup}>
                <label style={styles.label}>&nbsp;</label>
                <button 
                    onClick={handleClearFilters}
                    onMouseEnter={() => setClearBtnHover(true)}
                    onMouseLeave={() => setClearBtnHover(false)}
                    style={{...styles.clearBtn, ...(clearBtnHover ? styles.clearBtnHover : {})}}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
                    Καθαρισμός
                </button>
            </div>

          </div>

          <div style={styles.cardsContainer}>
            {currentVets.length > 0 ? (
              currentVets.map(vet => (
                // Περνάμε το rating στην κάρτα
                <VetCard key={vet.id} vet={vet} rating={getVetRating(vet.id)} />
              ))
            ) : (
              <p style={styles.noResults}>Δεν βρέθηκαν κτηνίατροι με αυτά τα κριτήρια.</p>
            )}
          </div>

          {filteredVets.length > itemsPerPage && (
            <div style={styles.paginationContainer}>
              <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} style={{...styles.pageBtn, ...(currentPage === 1 ? styles.pageBtnDisabled : {})}}>&lt; Προηγούμενο</button>
              <span style={styles.pageInfo}>Σελίδα {currentPage} από {totalPages}</span>
              <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} style={{...styles.pageBtn, ...(currentPage === totalPages ? styles.pageBtnDisabled : {})}}>Επόμενο &gt;</button>
            </div>
          )}
        </div>

        {/* Στήλη Χάρτη */}
        <div style={styles.mapColumn}>
          <div style={styles.mapWindow}>
            <MapContainer center={[37.9838, 23.7275]} zoom={11} style={{ height: "100%", width: "100%" }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap'/>
              {currentVets.map(vet => {
                const city = vet.vet_details?.address_info?.city || 'Αθήνα';
                const position = getCoordinates(city);
                const offset = (Math.random() - 0.5) * 0.008; 
                return (
                  <Marker key={vet.id} position={[position[0] + offset, position[1] + offset]}>
                    <Popup>
                      <strong>{vet.name} {vet.surname}</strong><br/>
                      {city}<br/>
                      <span style={{color:'#f59e0b', fontWeight:'bold'}}>★ {getVetRating(vet.id).toFixed(1)}</span>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>

      </div>
      <Footer />
    </div>
  );
};

const styles = {
  pageContainer: { minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' },
  mainContent: { display: 'flex', flexDirection: 'row', maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '20px', gap: '30px', alignItems: 'flex-start', marginLeft: '260px' },
  listColumn: { flex: 1 },
  title: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '10px', color: '#87CEEB' },
  
  filtersContainer: { display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap', alignItems: 'flex-end', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e0e0e0' },
  filterGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '130px' },
  label: { fontSize: '0.8rem', fontWeight: '700', color: '#555', textTransform: 'uppercase', letterSpacing: '0.5px' },
  
  customDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    border: '1px solid #cbd5e1',
    borderTop: 'none',
    borderBottomLeftRadius: '8px',
    borderBottomRightRadius: '8px',
    maxHeight: '230px', /* Shows approx 5-6 items before scrolling */
    overflowY: 'auto',
    zIndex: 10,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    margin: 0,
    padding: 0
  },
  dropdownItem: {
    padding: '12px 14px',
    cursor: 'pointer',
    borderBottom: '1px solid #f1f5f9',
    fontSize: '0.95rem',
    color: '#333'
  },
  input: { padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none', width: '100%', boxSizing: 'border-box', height: '44px' },
  select: { padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontSize: '0.95rem', outline: 'none', cursor: 'pointer', width: '100%', boxSizing: 'border-box', height: '44px' },
  
  clearBtn: { padding: '0 20px', backgroundColor: 'transparent', color: '#FFB085', border: '2px solid #FFB085', borderRadius: '30px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '44px', marginTop: '-15px', transition: 'all 0.2s ease', whiteSpace: 'nowrap' },
  clearBtnHover: { backgroundColor: '#FFB085', color: '#ffffff', boxShadow: '0 4px 10px rgba(61, 139, 112, 0.2)', transform: 'translateY(-1px)' },
  
  cardsContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginBottom: '30px' },
  noResults: { color: '#7f8c8d', fontSize: '1.2rem', marginTop: '20px' },

  paginationContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '20px', padding: '20px 0' },
  pageBtn: { padding: '10px 20px', backgroundColor: '#ffffff', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', color: '#333', fontWeight: '600', transition: 'all 0.2s' },
  pageBtnDisabled: { backgroundColor: '#f5f5f5', color: '#aaa', cursor: 'not-allowed', borderColor: '#eee' },
  pageInfo: { color: '#555', fontWeight: '500' },

  mapColumn: { width: '400px', display: 'flex', flexDirection: 'column', position: 'sticky', top: '130px', right: '30px', zIndex: 0 },
  mapWindow: { height: '600px', width: '100%', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', border: '4px solid white' },
};

export default OwnerFindVetPage;