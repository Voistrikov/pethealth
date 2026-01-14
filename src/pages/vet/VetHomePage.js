import React, { useState } from 'react';
import { Search, Plus, ZoomIn, ZoomOut } from 'lucide-react'; // Κρατάμε μόνο όσα χρησιμοποιούμε
import { Link } from 'react-router-dom';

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
import VetNavbar from '../../components/VetNavbar';
import '../../styles/VetHomePage.css';

// Image
import vetHeroIllustration from '../../assets/vet_hero_small.png';

const VetHomePage = () => {
    const [searchQuery, setSearchQuery] = useState('');

    // State για τα γεγονότα (Ραντεβού)
    // ΣΗΜΕΙΩΣΗ: Χρησιμοποιώ στατικές ημερομηνίες για το demo. 
    // Σε πραγματική εφαρμογή θα είναι δυναμικές.
    const [events, setEvents] = useState([
        { id: '1', title: '(Δ) Θανάση', start: '2025-11-17T09:00:00', end: '2025-11-17T09:30:00', classNames: ['event-exam'] },
        { id: '2', title: '(Χ) Παπαδόπουλου', start: '2025-11-17T09:30:00', end: '2025-11-17T12:30:00', classNames: ['event-surgery'] },
        { id: '3', title: '(Ε) Παπασταύρου', start: '2025-11-17T17:00:00', end: '2025-11-17T17:30:00', classNames: ['event-visit'] },

        { id: '4', title: '(Χ) Στεφανίδη', start: '2025-11-18T09:00:00', end: '2025-11-18T12:00:00', classNames: ['event-surgery'] },
        { id: '5', title: '(Ε) Δελόγλου', start: '2025-11-18T17:30:00', end: '2025-11-18T18:00:00', classNames: ['event-blue'] },
        { id: '6', title: '(Ε) Τζίνη', start: '2025-11-18T18:00:00', end: '2025-11-18T18:30:00', classNames: ['event-blue'] },

        { id: '7', title: '(Δ) Βαρώνος', start: '2025-11-19T09:30:00', end: '2025-11-19T10:00:00', classNames: ['event-exam'] },
        { id: '8', title: '(Δ) Παπαπαρασκευά', start: '2025-11-19T11:30:00', end: '2025-11-19T12:00:00', classNames: ['event-dark'] },

        { id: '9', title: '(Χ) Μάνης', start: '2025-11-20T10:00:00', end: '2025-11-20T13:00:00', classNames: ['event-surgery'] },
    ]);

    // ΝΕΟ STATE: Ελέγχει το ύψος του κάθε κελιού (30λεπτο)
    // Default τιμή 40px (κανονικό). 
    const [slotHeight, setSlotHeight] = useState(40);

    // --- Logic 1: Αναζήτηση (Mock) ---
    const handleSearch = () => {
        if (!searchQuery.trim()) {
            alert("Παρακαλώ πληκτρολογήστε Microchip ή ΑΦΜ");
            return;
        }
        // Mock DB
        const mockDB = [
            { id: '123', name: 'Max', owner: 'Παπαδόπουλος' },
            { id: '456', name: 'Bella', owner: 'Στεφανίδη' }
        ];
        const found = mockDB.find(p => p.id === searchQuery || p.owner.includes(searchQuery));

        if (found) alert(`Βρέθηκε!\nΖώο: ${found.name}\nΙδιοκτήτης: ${found.owner}`);
        else alert('Δεν βρέθηκε εγγραφή.');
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

                            <Link to="/add-pet" className="new-pet-btn" style={{ textDecoration: 'none' }}>
                                <Plus size={18} /> Νέο Κατοικίδιο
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