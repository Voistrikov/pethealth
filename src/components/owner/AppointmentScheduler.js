import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import '../../styles/CalendarOverrides.css';
import moment from 'moment';
import 'moment/locale/el';
import { Syringe, Stethoscope, Clock, Calendar as CalendarIcon, AlertCircle, PlusCircle } from 'lucide-react';

const AppointmentScheduler = ({
    selectedVet,
    existingAppointments,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    visitType,
    setVisitType,
    comments,
    setComments,
    isLocked = false // Default to false
}) => {

    const [availableSlots, setAvailableSlots] = useState([]);

    // Βοηθητικός πίνακας για αντιστοίχιση αριθμού ημέρας (0-6) με τα κλειδιά της βάσης
    const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    useEffect(() => {
        if (selectedVet && selectedDate) {
            calculateAvailableSlots();
            setSelectedTime(null);
        }
    }, [selectedDate, selectedVet, existingAppointments]);

    // 1. Υπολογισμός Διαθέσιμων Slots
    const calculateAvailableSlots = () => {
        if (!selectedVet?.vet_details?.operating_hours || !selectedDate) {
            setAvailableSlots([]);
            return;
        }

        // ΔΙΟΡΘΩΣΗ: Χρήση του day() (0-6) για να πάρουμε το σωστό αγγλικό κλειδί
        const dayIndex = moment(selectedDate).day();
        const dayName = dayKeys[dayIndex]; // π.χ. 'monday'

        console.log('DEBUG: calculateAvailableSlots', { selectedDate, dayIndex, dayName });

        const shifts = selectedVet.vet_details.operating_hours[dayName];
        console.log('DEBUG: shifts', shifts);

        if (!shifts || shifts.length === 0) {
            setAvailableSlots([]);
            return;
        }

        const durationMinutes = 30;
        const stepMinutes = 30; // Αλλαγή σε 30 για να ταιριάζει με τα μισάωρα που ζητήσατε (ή 15 αν θέλετε ενδιάμεσα)

        let slots = [];

        shifts.forEach(shift => {
            let current = moment(shift.start, 'HH:mm');
            const end = moment(shift.end, 'HH:mm');

            while (current.clone().add(durationMinutes, 'minutes').isSameOrBefore(end)) {

                const slotStartStr = current.format('HH:mm');
                const slotEndObj = current.clone().add(durationMinutes, 'minutes');

                const isBooked = existingAppointments.some(app => {
                    if (String(app.vetId) !== String(selectedVet.id)) return false;

                    const appDate = moment(app.start).format('YYYY-MM-DD');
                    const selectedDateStr = moment(selectedDate).format('YYYY-MM-DD');
                    if (appDate !== selectedDateStr) return false;

                    const appStart = moment(app.start);
                    const appEnd = moment(app.end);

                    const currentSlotStart = moment(`${selectedDateStr}T${slotStartStr}`);
                    const currentSlotEnd = moment(`${selectedDateStr}T${slotEndObj.format('HH:mm')}`);

                    return currentSlotStart.isBefore(appEnd) && currentSlotEnd.isAfter(appStart);
                });

                if (!isBooked) {
                    slots.push(`${slotStartStr} - ${slotEndObj.format('HH:mm')}`);
                }

                current.add(stepMinutes, 'minutes');
            }
        });

        setAvailableSlots(slots);
    };

    // 2. Υπολογισμός Χρώματος Ημερολογίου
    const getTileClassName = ({ date, view }) => {
        if (view !== 'month' || !selectedVet?.vet_details?.operating_hours) return '';

        // ΔΙΟΡΘΩΣΗ: Χρήση του day() και εδώ
        const dayIndex = moment(date).day();
        const dayName = dayKeys[dayIndex];

        const shifts = selectedVet.vet_details.operating_hours[dayName];

        // Α. Κλειστό
        if (!shifts || shifts.length === 0) return 'tile-closed';

        // Β. Παρελθόν
        if (moment(date).isBefore(moment(), 'day')) return 'tile-past';

        // Γ. Χωρητικότητα
        let totalAvailableMinutes = 0;
        shifts.forEach(shift => {
            const start = moment(shift.start, 'HH:mm');
            const end = moment(shift.end, 'HH:mm');
            totalAvailableMinutes += end.diff(start, 'minutes');
        });

        if (totalAvailableMinutes === 0) return 'tile-closed';

        // Δ. Κρατήσεις
        const dateStr = moment(date).format('YYYY-MM-DD');
        let totalBookedMinutes = 0;

        existingAppointments.forEach(app => {
            if (String(app.vetId) === String(selectedVet.id) &&
                moment(app.start).format('YYYY-MM-DD') === dateStr &&
                app.status !== 'cancelled') {

                const start = moment(app.start);
                const end = moment(app.end);
                totalBookedMinutes += end.diff(start, 'minutes');
            }
        });

        // Ε. Ποσοστό
        const ratio = totalBookedMinutes / totalAvailableMinutes;

        if (ratio >= 0.95) return 'tile-red';
        if (ratio >= 0.60) return 'tile-orange';
        return 'tile-green';
    };

    return (
        <div style={styles.container}>
            <h1 style={{ fontSize: '1.4rem', color: '#FFB085', fontWeight: '700', margin: 0, marginTop: '-30px', marginBottom: '20px' }}>Στοιχεία Ραντεβού</h1>

            {/* 1. Επιλογή Υπηρεσίας */}
            <div style={{ marginBottom: '30px' }}>
                <div style={styles.sectionHeader}>1. Επιλέξτε Υπηρεσία *</div>
                <div style={styles.serviceGrid}>
                    {visitType === 'registration' ? (
                        <div style={{ ...styles.serviceCard, ...styles.serviceCardActive }}>
                            <div style={{ ...styles.iconCircle, backgroundColor: '#dcfce7', color: '#16a34a' }}><PlusCircle size={24} /></div>
                            <div><div style={styles.serviceTitle}>Εγγραφή Νέου Ζώου</div><div style={styles.serviceDesc}>Απαιτείται επίσκεψη</div></div>
                        </div>
                    ) : (
                        <>
                            <div onClick={() => !isLocked && setVisitType('vaccine')} style={{ ...styles.serviceCard, ...(visitType === 'vaccine' ? styles.serviceCardActive : {}), opacity: isLocked && visitType !== 'vaccine' ? 0.5 : 1, cursor: isLocked ? 'default' : 'pointer' }}>
                                <div style={{ ...styles.iconCircle, backgroundColor: visitType === 'vaccine' ? '#dbeafe' : '#f3f4f6', color: visitType === 'vaccine' ? '#2563eb' : '#6b7280' }}><Syringe size={24} /></div>
                                <div><div style={styles.serviceTitle}>Εμβολιασμός</div><div style={styles.serviceDesc}>{isLocked ? 'Δεν αλλάζει' : 'Ετήσιος ή επαναληπτικός'}</div></div>
                            </div>
                            <div onClick={() => !isLocked && setVisitType('exam')} style={{ ...styles.serviceCard, ...(visitType === 'exam' ? styles.serviceCardActive : {}), opacity: isLocked && visitType !== 'exam' ? 0.5 : 1, cursor: isLocked ? 'default' : 'pointer' }}>
                                <div style={{ ...styles.iconCircle, backgroundColor: visitType === 'exam' ? '#fef6db' : '#f3f4f6', color: visitType === 'exam' ? '#ebcd25' : '#6b7280' }}><Stethoscope size={24} /></div>
                                <div><div style={styles.serviceTitle}>Διαγνωστική Εξέταση</div><div style={styles.serviceDesc}>{isLocked ? 'Δεν αλλάζει' : 'Check-up ή ασθένεια'}</div></div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* 2. Ημερολόγιο & Ώρες */}
            <div style={styles.mainLayout}>
                <div style={styles.leftColumn}>
                    <div style={styles.sectionHeader}><CalendarIcon size={18} style={{ marginRight: '8px' }} /> 2. Ημερομηνία *</div>
                    <div style={styles.calendarContainer}>
                        <Calendar
                            onChange={setSelectedDate}
                            value={selectedDate}
                            minDate={new Date()}
                            locale="el"
                            prev2Label={null}
                            next2Label={null}
                            tileClassName={getTileClassName}
                        />
                        <div style={styles.legend}>
                            <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#dcfce7' }}></span> Διαθέσιμο</div>
                            <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#ffedd5' }}></span> Περιορισμένο</div>
                            <div style={styles.legendItem}><span style={{ ...styles.dot, background: '#fee2e2' }}></span> Γεμάτο</div>
                        </div>
                    </div>
                </div>

                <div style={styles.rightColumn}>
                    <div style={styles.sectionHeader}><Clock size={18} style={{ marginRight: '8px' }} /> 3. Ώρα *</div>
                    <div style={styles.timeSlotContainer}>
                        <div style={styles.selectedDateLabel}>
                            {moment(selectedDate).format('dddd, D MMMM')}
                        </div>

                        {availableSlots.length > 0 ? (
                            <div style={styles.slotsGrid}>
                                {availableSlots.map((timeRange, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedTime(timeRange.split(' - ')[0])}
                                        style={{
                                            ...styles.timeChip,
                                            ...(selectedTime === timeRange.split(' - ')[0] ? styles.timeChipActive : {})
                                        }}
                                    >
                                        {timeRange}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div style={styles.emptyState}>
                                <AlertCircle size={32} color="#9ca3af" />
                                <p>Δεν υπάρχουν διαθέσιμα ραντεβού.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. Σχόλια */}
            <div style={{ marginTop: '30px' }}>
                <div style={styles.sectionHeader}>4. Σχόλια {isLocked && <span style={{ fontSize: '0.8rem', fontWeight: 'normal', marginLeft: '10px', color: '#999' }}>(Κλειδωμένο)</span>}</div>
                <textarea
                    style={{ ...styles.textarea, backgroundColor: isLocked ? '#e5e7eb' : '#f9fafb', color: isLocked ? '#6b7280' : '#1f2937' }}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    maxLength={100}
                    placeholder="Π.χ. Το ζώο είναι φοβικό..."
                    readOnly={isLocked}
                />
            </div>
        </div>
    );
};

const styles = {
    container: { animation: 'fadeIn 0.5s ease-out', fontFamily: "'Segoe UI', sans-serif" },
    sectionHeader: { fontSize: '1.1rem', fontWeight: '700', color: '#374151', marginBottom: '15px', display: 'flex', alignItems: 'center' },
    serviceGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' },
    serviceCard: { borderColor: '#e5e7eb', display: 'flex', alignItems: 'center', padding: '15px', backgroundColor: 'white', border: '2px solid #e5e7eb', borderColor: '#f0f0f0', borderRadius: '16px', cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative', gap: '15px' },
    serviceCardActive: { borderColor: '#399270', backgroundColor: '#f0fdf4', boxShadow: '0 4px 12px rgba(45, 138, 102, 0.15)' },
    iconCircle: { width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    serviceTitle: { fontWeight: '700', color: '#1f2937', fontSize: '1rem' },
    serviceDesc: { color: '#6b7280', fontSize: '0.85rem' },
    mainLayout: { display: 'flex', gap: '30px', flexWrap: 'wrap' },
    leftColumn: { flex: '1 1 350px' },
    rightColumn: { flex: '1 1 300px' },
    calendarContainer: { backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f3f4f6' },
    legend: { display: 'flex', gap: '15px', marginTop: '15px', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '8px', fontSize: '0.85rem', color: '#666' },
    legendItem: { display: 'flex', alignItems: 'center', gap: '6px' },
    dot: { width: '10px', height: '10px', borderRadius: '50%', display: 'inline-block', border: '1px solid #ddd' },
    timeSlotContainer: { backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f3f4f6', height: 'fit-content', minHeight: '340px' },
    selectedDateLabel: { fontSize: '0.9rem', color: '#4b5563', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px dashed #e5e7eb', fontWeight: 'bold', textTransform: 'capitalize' },
    slotsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '10px', maxHeight: '300px', overflowY: 'auto' },
    timeChip: { borderColor: '#f0f0f0', padding: '10px 5px', borderRadius: '12px', border: '1px solid #e5e7eb', backgroundColor: 'white', color: '#374151', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500', textAlign: 'center' },
    timeChipActive: { backgroundColor: '#2d8a66', color: 'white', borderColor: '#2d8a66', transform: 'scale(1.05)' },
    emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#6b7280', textAlign: 'center', gap: '10px', marginTop: '40px' },
    textarea: { width: '100%', height: '100px', padding: '15px', borderRadius: '12px', border: '1px solid #d1d5db', fontSize: '1rem', resize: 'none', backgroundColor: '#f9fafb' }
};

export default AppointmentScheduler;