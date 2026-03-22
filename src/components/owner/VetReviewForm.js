import React, { useState, useEffect } from 'react';
import { Star, Send, AlertCircle } from 'lucide-react';

import defaultUser from '../../assets/default_user.png';

const formatOwnerName = (user, type) => {
    if (!user) return 'Ανώνυμος';
    const n = user.name || '';
    const s = user.surname || '';
    
    switch (type) {
        case 'initial_surname': return `${n.charAt(0)}. ${s}`;
        case 'name_initial': return `${n} ${s.charAt(0)}.`;
        case 'initials': return `${n.charAt(0)}. ${s.charAt(0)}.`;
        case 'full': default: return `${n} ${s}`;
    }
};

const VetReviewForm = ({ vet, user, initialReview, onSubmit, onCancel }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [hoverRating, setHoverRating] = useState(0);
    const [nameDisplayType, setNameDisplayType] = useState(user?.nameDisplayType || 'full');
    const [validationError, setValidationError] = useState("");

    useEffect(() => {
        if (initialReview) {
            setRating(initialReview.stars);
            setComment(initialReview.text || ""); // Χειρισμός αν είναι κενό
        } else {
            setRating(0);
            setComment("");
            setValidationError("");
            setNameDisplayType(user?.nameDisplayType || 'full');
        }
    }, [initialReview, user]);

    const handleSubmit = () => {
        setValidationError("");

        if (rating === 0) {
            setValidationError("Παρακαλώ επιλέξτε βαθμολογία (αστέρια).");
            return;
        }
        
        // ΑΦΑΙΡΕΣΑΜΕ τον έλεγχο για το σχόλιο (!comment.trim())
        // Τώρα επιτρέπεται να είναι κενό.

        const formattedName = formatOwnerName(user, nameDisplayType);
        
        onSubmit({
            stars: rating,
            text: comment.trim(), // Στέλνουμε το trim για να μην έχει μόνο κενά
            ownerName: formattedName,
            nameDisplayType: nameDisplayType 
        });
    };

    return (
        <div style={styles.container}>
            <div style={styles.vetHeader}>
                <img 
                    src={vet.avatar || defaultUser} 
                    alt="vet" 
                    style={styles.vetAvatar}
                    onError={(e)=>{e.target.onerror=null; e.target.src=defaultUser}}
                />
                <div>
                    <h2 style={{margin:0, color:'#333'}}>
                        {initialReview ? "Επεξεργασία Αξιολόγησης:" : "Αξιολόγηση για:"} <br/>
                        <span style={{color:'#0284c7'}}>Δρ. {vet.name} {vet.surname}</span>
                    </h2>
                    {onCancel && (
                        <button onClick={onCancel} style={styles.cancelLink}>Ακύρωση</button>
                    )}
                </div>
            </div>

            <div style={styles.formBody}>
                {/* Επιλογή Εμφάνισης Ονόματος */}
                <div style={styles.displayOptionContainer}>
                    <label style={styles.sectionLabel}>Το όνομά σας θα φαίνεται ως:</label>
                    <div style={styles.radioGroup}>
                        {[
                            { val: 'full', label: formatOwnerName(user, 'full') },
                            { val: 'initial_surname', label: formatOwnerName(user, 'initial_surname') },
                            { val: 'name_initial', label: formatOwnerName(user, 'name_initial') },
                            { val: 'initials', label: formatOwnerName(user, 'initials') }
                        ].map((opt) => (
                            <label key={opt.val} style={styles.radioLabel}>
                                <input 
                                    type="radio" 
                                    name="nameDisplay"
                                    value={opt.val}
                                    checked={nameDisplayType === opt.val}
                                    onChange={() => setNameDisplayType(opt.val)}
                                    style={{marginRight: '8px', cursor:'pointer'}}
                                />
                                {opt.label}
                            </label>
                        ))}
                    </div>
                </div>

                <hr style={{margin: '20px 0', border: '0', borderTop: '1px solid #eee'}}/>

                <label style={styles.label}>Βαθμολογία</label>
                <div style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                            key={star}
                            size={32}
                            fill={(hoverRating || rating) >= star ? "#fbbf24" : "none"}
                            color={(hoverRating || rating) >= star ? "#fbbf24" : "#ccc"}
                            style={{cursor:'pointer', transition:'transform 0.2s'}}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => { setRating(star); setValidationError(""); }}
                        />
                    ))}
                </div>

                <label style={styles.label}>Σχόλιο (Προαιρετικό)</label>
                <textarea 
                    style={styles.textarea}
                    placeholder="Περιγράψτε την εμπειρία σας ..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />

                {validationError && (
                    <div style={styles.inlineError}>
                        <AlertCircle size={16} /> {validationError}
                    </div>
                )}

                <button onClick={handleSubmit} style={initialReview ? styles.updateBtn : styles.submitBtn}>
                    <Send size={18} /> {initialReview ? "Ενημέρωση" : "Υποβολή"}
                </button>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.3s ease' },
    vetHeader: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #eee' },
    vetAvatar: { width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' },
    cancelLink: { background: 'none', border: 'none', color: '#e74c3c', textDecoration: 'underline', cursor: 'pointer', padding: 0, marginTop: '5px', fontSize: '0.9rem' },
    
    formBody: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #f0f0f0' },
    
    displayOptionContainer: { marginBottom: '15px', backgroundColor:'#f8fafc', padding:'15px', borderRadius:'8px', border:'1px solid #e2e8f0' },
    sectionLabel: { display: 'block', fontSize: '0.9rem', fontWeight: '700', color: '#555', marginBottom: '10px' },
    radioGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    radioLabel: { fontSize: '0.95rem', color: '#333', cursor: 'pointer', display: 'flex', alignItems: 'center' },

    label: { display: 'block', fontSize: '1rem', fontWeight: '600', marginBottom: '10px', color: '#444' },
    starsContainer: { display: 'flex', gap: '8px', marginBottom: '25px' },
    textarea: { width: '94%', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', minHeight: '120px', fontSize: '1rem', marginBottom: '20px', resize: 'vertical', },
    
    inlineError: { color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '6px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' },

    submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', padding: '12px', backgroundColor: '#27AE60', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer' },
    updateBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', padding: '12px', backgroundColor: '#F2994A', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer' },
};

export default VetReviewForm;