import React, { useState } from 'react';
import { Search, Plus, ZoomIn, ZoomOut } from 'lucide-react'; // Κρατάμε μόνο όσα χρησιμοποιούμε
import { Link, useNavigate } from 'react-router-dom';

// FullCalendar Imports
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import elLocale from '@fullcalendar/core/locales/el'; // Ελληνικά

// Components
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar';
import '../../styles/VetHomePage.css';

// Import Context και Data
import { useVetPatient } from '../../components/vet/VetPatientContext';
import usersData from '../../data/users.json';

// Image
import vetHeroIllustration from '../../assets/vet_hero_small.png';

const VetHomePage = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const navigate = useNavigate();
    const { setSearchResult, setSelectedPet } = useVetPatient();

    // State για τα γεγονότα (Ραντεβού)
    // ΣΗΜΕΙΩΣΗ: Χρησιμοποιώ στατικές ημερομηνίες για το demo. 
    // Σε πραγματική εφαρμογή θα είναι δυναμικές.
    const [events, setEvents] = useState([
    ]);

    // ΝΕΟ STATE: Ελέγχει το ύψος του κάθε κελιού (30λεπτο)
    // Default τιμή 40px (κανονικό). 
    const [slotHeight, setSlotHeight] = useState(40);

    // --- Logic 1: Αναζήτηση (Mock) ---
    const handleSearch = () => {
        const query = searchQuery.trim();
        if (!query) {
            alert("Παρακαλώ πληκτρολογήστε Microchip ή ΑΦΜ");
            return;
        }

        const users = usersData.users || [];
        let foundOwner = null;
        let foundPets = [];
        let specificPet = null;

        // Βήμα Α: Έλεγχος αν είναι Microchip (ψάχνουμε μέσα στα pets των owners)
        //
        foundOwner = users.find(u => 
            u.role === 'owner' && 
            u.owner_details.pets.some(p => p.microchip === query)
        );

        if (foundOwner) {
            foundPets = foundOwner.owner_details.pets;
            specificPet = foundPets.find(p => p.microchip === query);
        } else {
            // Βήμα Β: Έλεγχος αν είναι ΑΦΜ
            foundOwner = users.find(u => 
                u.role === 'owner' && u.afm === query
            );
            if (foundOwner) {
                foundPets = foundOwner.owner_details.pets;
            }
        }

        // Βήμα Γ: Αποτέλεσμα και Πλοήγηση
        if (foundOwner) {
            // Ενημέρωση του Context
            setSearchResult({ owner: foundOwner, pets: foundPets });

            // Λογική επιλογής κατοικιδίου
            if (specificPet) {
                // Αν βρέθηκε με microchip, επιλέγουμε το συγκεκριμένο
                setSelectedPet(specificPet);
            } else if (foundPets.length === 1) {
                // Αν βρέθηκε με ΑΦΜ και έχει μόνο ένα ζώο, το επιλέγουμε
                setSelectedPet(foundPets[0]);
            } else {
                // Αν έχει πολλά ζώα (με ΑΦΜ), δεν επιλέγουμε κανένα (θα επιλέξει ο χρήστης)
                setSelectedPet(null);
            }

            // Πλοήγηση στη σελίδα "Ο Ασθενής μου"
            // ΣΗΜΕΙΩΣΗ: Αντικαταστήστε το '/vet/patient' με το ακριβές path που έχετε στο App.js
            navigate('/vet/my-patient');
        } else {
            alert('Δεν βρέθηκε εγγραφή με αυτό το Microchip ή ΑΦΜ.');
        }
    };

    // --- Logic 2: Προσθήκη Ραντεβού (Click & Drag) ---
    const handleDateSelect = (selectInfo) => {
        let title = prompt('Εισάγετε όνομα/τίτλο ραντεβού:');
        let calendarApi = selectInfo.view.calendar;
        calendarApi.unselect();

        if (title) {
            calendarApi.addEvent({
                id: String(Math.random()),
                title,
                start: selectInfo.startStr,
                end: selectInfo.endStr,
                allDay: selectInfo.allDay,
                classNames: ['event-blue'] // Default χρώμα
            });
        }
    };

    // --- Logic 3: Drag & Drop Update ---
    const handleEventDrop = (info) => {
        // Εδώ θα έμπαινε κώδικας για update στη βάση δεδομένων
        console.log("Το ραντεβού μετακινήθηκε:", info.event.title, info.event.startStr);
    };

    // --- Logic 4: Διαγραφή με κλικ ---
    const handleEventClick = (clickInfo) => {
        if (window.confirm(`Διαγραφή του ραντεβού '${clickInfo.event.title}';`)) {
            clickInfo.event.remove();
        }
    };

    // Λογική Zoom In (Μεγέθυνση)
    const handleZoomIn = () => {
        setSlotHeight(prev => Math.min(prev + 10, 100)); // Max 100px
    };

    // Λογική Zoom Out (Σμίκρυνση)
    const handleZoomOut = () => {
        setSlotHeight(prev => Math.max(prev - 10, 25)); // Min 25px
    };

    return (
        <div className="landing-container vet-dashboard-bg">
            <Header />
            <Breadcrumb paths={[{ name: "Κτηνίατρος", url: null }]} />
            <VetNavbar />

            <div className="vet-dashboard-layout">
                <main className="dashboard-main">

                    {/* --- Hero Section --- */}
                    <div className="dashboard-hero">
                        <div className="hero-text-area">
                            <h1 className="dashboard-title">Κτηνίατρος</h1>

                            <div className="search-row">
                                <div className="search-input-wrapper">
                                    <input
                                        type="text"
                                        placeholder="Αναζήτηση Microchip ή ΑΦΜ"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    />
                                    <Search
                                        className="search-icon"
                                        size={20}
                                        onClick={handleSearch}
                                        style={{ cursor: 'pointer' }}
                                    />
                                </div>
                            </div>

                            <Link to="/add-pet" className="new-pet-btn" style={{ textDecoration: 'none', marginTop: '30px', marginLeft: '30px' }}>
                                <Plus size={20} /> Νέο Κατοικίδιο
                            </Link>
                        </div>

                        <div className="hero-image-area">
                            <img src={vetHeroIllustration} alt="Vet Team" />
                        </div>
                    </div>

                    {/* --- CALENDAR SECTION (FullCalendar) --- */}
                    <div className="calendar-container">
                        {/* Toolbar με τα κουμπιά Zoom */}
                        <div className="calendar-toolbar-custom" style={{ marginBottom: '10px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button onClick={handleZoomOut} className="tool-btn" title="Σμίκρυνση">
                                <ZoomOut size={20} />
                            </button>
                            <button onClick={handleZoomIn} className="tool-btn" title="Μεγέθυνση">
                                <ZoomIn size={20} />
                            </button>
                        </div>

                        {/* Περνάμε τη μεταβλητή CSS στο wrapper του ημερολογίου */}
                        <div style={{ "--fc-slot-height": `${slotHeight}px`, height: '100%' }}>
                            <FullCalendar
                                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                                initialView="timeGridWeek"
                                headerToolbar={{
                                    left: 'prev,next today',
                                    center: 'title',
                                    right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
                                }}
                                locale={elLocale} // Ελληνικά

                                // Ρυθμίσεις Εμφάνισης
                                slotMinTime="07:00:00"
                                slotMaxTime="23:00:00"
                                allDaySlot={false}
                                slotDuration="00:30:00"
                                height="100%"
                                contentHeight={700}
                                expandRows={true}
                                stickyHeaderDates={true}

                                // Δεδομένα & Interactivity
                                events={events}
                                editable={true} // Drag & Drop
                                selectable={true} // Click & Drag to create
                                selectMirror={true}
                                dayMaxEvents={true}

                                // Handlers
                                select={handleDateSelect}
                                eventClick={handleEventClick}
                                eventDrop={handleEventDrop}
                            />
                        </div>
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default VetHomePage;