import React from 'react';
import moment from 'moment';
import 'moment/locale/el';
import { X, Calendar, Clock, User, Phone, PawPrint, Trash2, Check, RefreshCw } from 'lucide-react';

const AppointmentQuickView = ({
    appointment, onClose,
    onCancel, onDelete, onReschedule, onConfirm, // Handlers
    onDetails
}) => {
    const [confirmation, setConfirmation] = React.useState(null); // 'cancel' | 'delete'

    if (!appointment) return null;

    const dateStr = moment(appointment.start).format('dddd, DD MMMM');
    const timeStr = `${moment(appointment.start).format('HH:mm')} - ${moment(appointment.end).format('HH:mm')}`;

    const status = appointment.status || 'confirmed';

    // Mapping
    const typeMap = { 'vaccine': 'Εμβολιασμός', 'exam': 'Διαγνωστική Εξέταση', 'surgery': 'Χειρουργική Επέμβαση' };
    const visitLabel = typeMap[appointment.type || appointment.visitType] || 'Επίσκεψη';

    // Details
    const ownerName = appointment.details?.ownerName || appointment.ownerName || '-';
    const ownerSurname = appointment.details?.ownerSurname || appointment.ownerSurname || '-';
    const petName = appointment.petName || '-';
    const petMicrochip = appointment.details?.petMicrochip || appointment.petMicrochip || '-';
    const phone = appointment.details?.ownerPhone || appointment.ownerPhone || '-';
    const comments = appointment.details?.comments || appointment.comments;

    // Badge Logic
    let badge = { bg: '#dbeafe', color: '#1e40af', label: 'Επιβεβαιωμένο' };
    if (status === 'cancelled') badge = { bg: '#f1f5f9', color: '#64748b', label: 'Ακυρωμένο' };
    else if (status === 'pending') badge = { bg: '#fee2e2', color: '#dc2626', label: 'Εκκρεμεί' };



    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.card} onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div style={styles.header}>
                    <span style={styles.dateTime}><Calendar size={14} style={{ marginRight: '5px' }} /> {dateStr}</span>
                    <button onClick={onClose} style={styles.closeBtn}><X size={18} /></button>
                </div>

                {/* Content */}
                <div style={styles.content}>
                    <div style={{ marginBottom: '15px' }}>
                        <span style={{ ...styles.badge, backgroundColor: badge.bg, color: badge.color }}>{badge.label}</span>
                    </div>

                    <h3 style={styles.serviceTitle}>{visitLabel}</h3>
                    <div style={styles.timeRow}><Clock size={16} /> {timeStr}</div>
                    <div style={styles.divider}></div>

                    <div style={styles.infoRow}>
                        <User size={16} style={styles.icon} />
                        <div><strong>{ownerSurname} {ownerName}</strong>{phone !== '-' && <div style={styles.subText}><Phone size={12} /> {phone}</div>}</div>
                    </div>

                    <div style={styles.infoRow}>
                        <PawPrint size={16} style={styles.icon} />
                        <div><strong>{petName}</strong><div style={styles.subText}>Microchip: {petMicrochip}</div></div>
                    </div>

                    {comments && <div style={styles.commentsBox}><strong>Σχόλια:</strong> {comments}</div>}

                    <div style={styles.detailsLinkContainer}>
                        <button onClick={() => onDetails(appointment)} style={styles.linkBtn}>Προβολή Λεπτομερειών</button>
                    </div>
                </div>

                {/* Actions Logic */}
                <div style={styles.actions}>
                    {moment(appointment.end).isBefore(moment()) ? (
                        <div style={{ textAlign: 'center', color: '#6b7280', fontStyle: 'italic', fontSize: '0.9rem' }}>
                            Το ραντεβού έχει ολοκληρωθεί.
                        </div>
                    ) : (
                        confirmation ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', width: '100%' }}>
                                <strong style={{ color: confirmation === 'delete' ? '#991b1b' : '#b91c1c' }}>
                                    {confirmation === 'delete' ? 'Οριστική Διαγραφή;' : 'Ακύρωση Ραντεβού;'}
                                </strong>
                                <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                                    <button
                                        onClick={() => {
                                            if (confirmation === 'delete') onDelete(appointment.id);
                                            else onCancel(appointment.id);
                                            setConfirmation(null);
                                        }}
                                        style={styles.confirmBtn}
                                    >
                                        <Check size={16} /> Ναι
                                    </button>
                                    <button onClick={() => setConfirmation(null)} style={styles.cancelBtn}>
                                        <X size={16} /> Όχι
                                    </button>
                                </div>
                            </div>
                        ) : (
                            status === 'cancelled' ? (
                                <button onClick={() => setConfirmation('delete')} style={styles.deleteBtn}><Trash2 size={16} /> Οριστική Διαγραφή</button>
                            ) : (
                                <>
                                    {status === 'pending' && (
                                        <button onClick={() => onConfirm(appointment.id)} style={styles.confirmBtn}><Check size={16} /> Επιβεβαίωση</button>
                                    )}
                                    <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                                        <button onClick={() => onReschedule(appointment)} style={styles.rescheduleBtn}><RefreshCw size={16} /> Αλλαγή</button>
                                        <button onClick={() => setConfirmation('cancel')} style={styles.cancelBtn}><X size={16} /> Ακύρωση Ραντεβού</button>
                                    </div>
                                </>
                            )
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

const styles = {
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(2px)' },
    card: { backgroundColor: '#fff', borderRadius: '16px', width: '360px', maxWidth: '90%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', overflow: 'hidden', border: '1px solid #e5e7eb', fontFamily: "'Segoe UI', sans-serif" },
    header: { padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' },
    dateTime: { fontWeight: '600', fontSize: '0.9rem', display: 'flex', alignItems: 'center' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' },
    content: { padding: '20px' },
    badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' },
    serviceTitle: { margin: '0 0 5px 0', color: '#1e293b', fontSize: '1.2rem', fontWeight: '700' },
    timeRow: { display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.95rem', marginBottom: '15px' },
    divider: { height: '1px', backgroundColor: '#e2e8f0', margin: '15px 0' },
    infoRow: { display: 'flex', gap: '12px', marginBottom: '15px', color: '#334155' },
    icon: { color: '#94a3b8', marginTop: '2px' },
    subText: { fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' },
    commentsBox: { backgroundColor: '#fff7ed', padding: '10px', borderRadius: '8px', fontSize: '0.9rem', color: '#9a3412', marginBottom: '15px', border: '1px dashed #fdba74' },
    detailsLinkContainer: { textAlign: 'center', marginTop: '10px' },
    linkBtn: { background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', textDecoration: 'underline' },
    actions: { padding: '20px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' },
    confirmBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', padding: '10px', fontWeight: '600', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    rescheduleBtn: { backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', padding: '10px', fontWeight: '600', cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    cancelBtn: { backgroundColor: '#fff', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '8px', padding: '10px', fontWeight: '600', cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    deleteBtn: { backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px', fontWeight: '600', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
};

export default AppointmentQuickView;