import React, { useState, useEffect, useMemo } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import usersData from '../../data/users.json';
import { useAuth } from '../../components/AuthContext';

import defaultDogImage from '../../assets/default_dog.png';
import defaultCatImage from '../../assets/default_cat.png';
import PetImage from '../../assets/pet_info.png';

// --- Helper: Μετατροπή Ελληνικής Ημερομηίας ---
const parseGreekDate = (dateString) => {
    if (!dateString) return new Date(0);
    const months = {
        'Ιανουαρίου': 0, 'Φεβρουαρίου': 1, 'Μαρτίου': 2, 'Απριλίου': 3, 'Μαΐου': 4, 'Ιουνίου': 5,
        'Ιουλίου': 6, 'Αυγούστου': 7, 'Σεπτεμβρίου': 8, 'Οκτωβρίου': 9, 'Νοεμβρίου': 10, 'Δεκεμβρίου': 11
    };
    try {
        const parts = dateString.split(' ');
        if (parts.length < 3) return new Date(0);
        const day = parseInt(parts[0], 10);
        const month = months[parts[1]];
        const year = parseInt(parts[2], 10);
        return new Date(year, month, day);
    } catch (e) { return new Date(0); }
};

// --- Helper: Labels ---
const getVisitTypeLabel = (type, originalType) => {
    switch (type) {
        case 'vaccine': return { label: 'ΕΜΒΟΛΙΑΣΜΟΣ', color: '#16a34a', bg: '#dcfce7' };
        case 'surgery': return { label: 'ΕΠΕΜΒΑΣΗ', color: '#dc2626', bg: '#fee2e2' };
        case 'exam': return { label: 'ΔΙΑΓΝΩΣΤΙΚΗ ΕΞΕΤΑΣΗ', color: '#2563eb', bg: '#dbeafe' };
        default: return { label: 'ΕΠΙΣΚΕΨΗ', color: '#4b5563', bg: '#f3f4f6' };
    }
};

const OwnerVisitHistoryPage = () => {
    const { user } = useAuth();
    const [allVisits, setAllVisits] = useState([]);

    // Filters State
    const [filterPet, setFilterPet] = useState('');
    const [filterType, setFilterType] = useState(''); // Άλλαξε από filterReason σε filterType
    const [filterVet, setFilterVet] = useState('');

    // Sorting State
    const [sortKey, setSortKey] = useState('date');
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        if (!user) return;
        const currentUserData = usersData.users.find(u => u.id === user.id && u.role === 'owner');

        if (currentUserData?.owner_details?.pets) {
            let visits = [];
            currentUserData.owner_details.pets.forEach(pet => {
                const history = pet.medical_history;
                if (!history) return;

                if (history.vaccines) {
                    history.vaccines.forEach(v => visits.push({
                        id: `vac-${pet.pet_id}-${v.date}-${v.product}`, date: v.date, dateObj: parseGreekDate(v.date),
                        petName: pet.name, petImage: pet.image, petSpecies: pet.species, reason: v.product || 'Εμβόλιο', vet: v.vet, type: 'vaccine', originalType: null
                    }));
                }
                if (history.exams) {
                    history.exams.forEach(e => visits.push({
                        id: `exam-${pet.pet_id}-${e.date}-${e.reason}`, date: e.date, dateObj: parseGreekDate(e.date),
                        petName: pet.name, petImage: pet.image, petSpecies: pet.species, reason: e.reason || 'Γενική Εξέταση', vet: e.vet, type: 'exam', originalType: null
                    }));
                }
                if (history.surgeries) {
                    history.surgeries.forEach(s => visits.push({
                        id: `surg-${pet.pet_id}-${s.date}-${s.type}`, date: s.date, dateObj: parseGreekDate(s.date),
                        petName: pet.name, petImage: pet.image, petSpecies: pet.species, reason: s.type || 'Χειρουργική Επέμβαση', vet: s.vet, type: 'surgery', originalType: s.type
                    }));
                }
            });
            setAllVisits(visits);
        }
    }, [user]);

    const uniquePets = useMemo(() => [...new Set(allVisits.map(v => v.petName))], [allVisits]);
    const uniqueVets = useMemo(() => [...new Set(allVisits.map(v => v.vet))], [allVisits]);

    const filteredVisits = useMemo(() => {
        return allVisits.filter(visit => {
            const matchesPet = filterPet === '' || visit.petName === filterPet;
            // Φιλτράρισμα με βάση το TYPE (vaccine, exam, surgery)
            const matchesType = filterType === '' || visit.type === filterType;
            const matchesVet = filterVet === '' || visit.vet === filterVet;
            return matchesPet && matchesType && matchesVet;
        });
    }, [allVisits, filterPet, filterType, filterVet]);

    const sortedVisits = useMemo(() => {
        return [...filteredVisits].sort((a, b) => {
            let valA, valB;
            if (sortKey === 'date') { valA = a.dateObj; valB = b.dateObj; }
            else if (sortKey === 'petName') { valA = a.petName; valB = b.petName; }
            else if (sortKey === 'reason') { valA = a.reason; valB = b.reason; }
            else if (sortKey === 'vet') { valA = a.vet; valB = b.vet; }
            else return 0;

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredVisits, sortKey, sortOrder]);

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortOrder('asc');
        }
    };

    const getSortIcon = (key) => {
        if (sortKey !== key) return <span style={{ opacity: 0.3, marginLeft: '5px' }}>⇅</span>;
        return <span style={{ marginLeft: '5px', color: '#0ea5e9' }}>{sortOrder === 'asc' ? '↑' : '↓'}</span>;
    };

    const clearFilters = () => {
        setFilterPet(''); setFilterType(''); setFilterVet('');
        setSortKey('date'); setSortOrder('desc');
    };

    return (
        <div className="landing-container" style={styles.pageContainer}>
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Τα Ραντεβού μου", url: "/owner/my-appointments" }, { name: "Ιστορικό Επισκέψεων", url: null }]} />
            <VetNavbar />

            <div style={styles.content}>
                <h1 style={styles.title}>Ιστορικό Επισκέψεων</h1>

                {/* Φίλτρα */}
                <div style={styles.filtersContainer}>
                    <div style={styles.filterGroup}>
                        <label style={styles.filterLabel}>Κατοικίδιο:</label>
                        <select value={filterPet} onChange={(e) => setFilterPet(e.target.value)} style={styles.select}>
                            <option value="">Όλα</option>
                            {uniquePets.map(pet => <option key={pet} value={pet}>{pet}</option>)}
                        </select>
                    </div>
                    <div style={styles.filterGroup}>
                        <label style={styles.filterLabel}>Τύπος / Λόγος:</label>
                        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={styles.select}>
                            <option value="">Όλοι</option>
                            <option value="vaccine">Εμβολιασμός</option>
                            <option value="exam">Διαγνωστική Εξέταση</option>
                            <option value="surgery">Επέμβαση</option>
                        </select>
                    </div>
                    <div style={styles.filterGroup}>
                        <label style={styles.filterLabel}>Κτηνίατρος:</label>
                        <select value={filterVet} onChange={(e) => setFilterVet(e.target.value)} style={styles.select}>
                            <option value="">Όλοι</option>
                            {uniqueVets.map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>
                    <button onClick={clearFilters} style={styles.clearButton}>Καθαρισμός</button>
                </div>

                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.headerRow}>
                                {/* Clickable Headers */}
                                <th style={styles.thClickable} onClick={() => handleSort('date')}>
                                    <div style={styles.thContent}>Ημερομηνία {getSortIcon('date')}</div>
                                </th>
                                <th style={styles.thClickable} onClick={() => handleSort('petName')}>
                                    <div style={styles.thContent}>Κατοικίδιο {getSortIcon('petName')}</div>
                                </th>
                                <th style={styles.thClickable} onClick={() => handleSort('reason')}>
                                    <div style={styles.thContent}>Τύπος / Λόγος {getSortIcon('reason')}</div>
                                </th>
                                <th style={styles.thClickable} onClick={() => handleSort('vet')}>
                                    <div style={styles.thContent}>Κτηνίατρος {getSortIcon('vet')}</div>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedVisits.length > 0 ? (
                                sortedVisits.map((visit, index) => {
                                    const styleInfo = getVisitTypeLabel(visit.type, visit.originalType);
                                    return (
                                        <tr key={index} style={index % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                                            <td style={styles.td}>
                                                <div style={styles.dateBox}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', color: '#6b7280' }}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                                    {visit.date}
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={styles.petCell}>
                                                    <img
                                                        src={visit.petImage || (visit.petSpecies === 'dog' ? defaultDogImage : (visit.petSpecies === 'cat' ? defaultCatImage : PetImage))}
                                                        alt={visit.petName}
                                                        style={styles.petImage}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = visit.petSpecies === 'dog' ? defaultDogImage : (visit.petSpecies === 'cat' ? defaultCatImage : PetImage);
                                                        }}
                                                    />
                                                    <span style={styles.petName}>{visit.petName}</span>
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={styles.reasonCell}>
                                                    <span style={{ ...styles.badge, backgroundColor: styleInfo.bg, color: styleInfo.color }}>{styleInfo.label}</span>
                                                    <span style={styles.reasonText}>{visit.reason}</span>
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={styles.vetCell}>
                                                    <span style={styles.vetName}>{visit.vet}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="4" style={styles.emptyState}>
                                        {user ? "Δεν βρέθηκαν επισκέψεις με αυτά τα κριτήρια." : "Παρακαλώ συνδεθείτε."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <Footer />
        </div>
    );
};

const styles = {
    pageContainer: { backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' },
    content: { maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '30px 20px', flex: 1, marginLeft: '260px', marginTop: '-10px', boxSizing: 'border-box' },
    title: { fontSize: '2.5rem', fontWeight: '700', marginLeft: '10px', marginBottom: '10px', color: '#87CEEB', },

    filtersContainer: { display: 'flex', gap: '15px', marginBottom: '25px', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', alignItems: 'flex-end', flexWrap: 'wrap' },
    filterGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    filterLabel: { fontSize: '0.85rem', fontWeight: '600', color: '#4b5563' },
    select: { padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', backgroundColor: '#fff', minWidth: '150px', fontSize: '0.9rem', color: '#374151', outline: 'none', cursor: 'pointer' },
    clearButton: { padding: '10px 20px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', height: '40px', marginLeft: 'auto', transition: 'background-color 0.2s' },

    tableContainer: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden', border: '1px solid #e5e7eb' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    headerRow: { backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' },

    // Updated Header Styles for Sorting
    thClickable: {
        padding: '16px 24px',
        fontSize: '0.95rem',
        fontWeight: '600',
        color: '#374151',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        cursor: 'pointer',
        userSelect: 'none',
        transition: 'background-color 0.2s'
    },
    thContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '5px'
    },

    rowEven: { backgroundColor: '#ffffff', borderBottom: '1px solid #f3f4f6' },
    rowOdd: { backgroundColor: '#fcfcfc', borderBottom: '1px solid #f3f4f6' },
    td: { padding: '16px 24px', color: '#4b5563', verticalAlign: 'middle' },
    dateBox: { display: 'flex', alignItems: 'center', fontWeight: '500', color: '#111827' },
    petCell: { display: 'flex', alignItems: 'center', gap: '12px' },
    petImage: { width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb' },
    petName: { fontWeight: '600', color: '#111827', fontSize: '1rem' },
    reasonCell: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' },
    badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' },
    reasonText: { fontSize: '0.95rem', color: '#374151' },
    vetCell: { fontWeight: '500', color: '#4b5563' },
    emptyState: { padding: '40px', textAlign: 'center', color: '#6b7280', fontSize: '1.1rem' }
};

export default OwnerVisitHistoryPage;