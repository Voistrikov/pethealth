import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, SaveIcon, Edit, CameraIcon, Copy, Trash2 } from 'lucide-react'; // Πρόσθεσε το Trash2
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const OwnerProfilePage = () => {
    const [user, setUser] = useState(null);
    const [originalUser, setOriginalUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    // ΝΕΟ: Ref για το κρυφό input αρχείων
    const fileInputRef = useRef(null);

    // URL του API
    const API_URL = "http://localhost:5000/users";

    useEffect(() => {
        // 1. Ανάκτηση του συνδεδεμένου χρήστη από το localStorage
        // Προϋπόθεση: Κατά το Login, πρέπει να αποθηκεύεις τα στοιχεία του χρήστη (π.χ. localStorage.setItem('user', JSON.stringify(loggedInUser)))
        const storedUserStr = localStorage.getItem('user');

        let currentUserId = null;

        if (storedUserStr) {
            const storedUser = JSON.parse(storedUserStr);
            currentUserId = storedUser.id; // Παίρνουμε το ID από τα αποθηκευμένα στοιχεία
        } else {
            // Αν δεν βρεθεί χρήστης, μπορείς να κάνεις redirect ή να δείξεις μήνυμα
            console.warn("Δεν βρέθηκε συνδεδεμένος χρήστης στο localStorage.");
            setLoading(false);
            return;
        }

        // 2. Κλήση στο API με το δυναμικό ID
        fetch(`${API_URL}/${currentUserId}`)
            .then(res => res.json())
            .then(data => {
                // Initialization checks για να αποφύγουμε errors αν λείπουν πεδία
                if (!data.owner_details) data.owner_details = {};
                if (!data.owner_details.pets) data.owner_details.pets = [];

                setUser(data);
                setOriginalUser(JSON.parse(JSON.stringify(data)));
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching owner data:", err);
                setLoading(false);
            });
    }, []);

    // --- Handlers ---
    const handleChange = (val, path) => {
        setUser(prev => {
            const newUser = { ...prev };
            let current = newUser;
            for (let i = 0; i < path.length - 1; i++) current = current[path[i]];
            current[path[path.length - 1]] = val;
            return newUser;
        });
    };

    // --- ΝΕΟ: Handler για την επιλογή φωτογραφίας ---
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Προαιρετικός έλεγχος μεγέθους (π.χ. όριο 2MB επειδή το base64 βαραίνει το json)
        if (file.size > 2 * 1024 * 1024) {
            alert("Το αρχείο είναι πολύ μεγάλο. Παρακαλώ επιλέξτε εικόνα μικρότερη από 2MB.");
            return;
        }

        // Χρήση FileReader για μετατροπή της εικόνας σε Base64 string
        const reader = new FileReader();
        reader.onloadend = () => {
            // Το result είναι ένα μακρύ string τύπου "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
            const base64String = reader.result;
            // Ενημερώνουμε το state όπως κάνουμε και με τα άλλα πεδία
            handleChange(base64String, ['avatar']);
        };
        // Διαβάζουμε το αρχείο ως Data URL
        reader.readAsDataURL(file);
    };

    // --- ΝΕΟ: Handler για διαγραφή φωτογραφίας ---
    const handleRemoveAvatar = () => {
        if (window.confirm("Είστε σίγουροι ότι θέλετε να αφαιρέσετε τη φωτογραφία;")) {
            // Ορίζουμε το avatar ως κενό string. 
            // Ο κώδικας στο render θα δείξει αυτόματα το default.png
            handleChange("", ['avatar']);
        }
    };

    const handleSave = () => {
        // Χρησιμοποιούμε το user.id που έχουμε ήδη στο state
        fetch(`${API_URL}/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        })
            .then(() => {
                setOriginalUser(JSON.parse(JSON.stringify(user)));
                setIsEditing(false);
                alert("Τα στοιχεία ενημερώθηκαν επιτυχώς!");
            })
            .catch(err => alert("Σφάλμα κατά την αποθήκευση"));
    };

    const handleCancel = () => {
        setUser(JSON.parse(JSON.stringify(originalUser)));
        setIsEditing(false);
    };

    if (loading) return <div className="page-loading" style={{ padding: '50px', textAlign: 'center' }}>Φόρτωση προφίλ...</div>;
    if (!user) return <div className="page-error" style={{ padding: '50px', textAlign: 'center' }}>Παρακαλώ συνδεθείτε για να δείτε το προφίλ σας.</div>;

    return (
        <div className="landing-container">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "το Προφίλ μου", url: null }]} />

            <div className="page-container">
                <OwnerNavbar />

                <div className="main-area">
                    <div style={{ marginBottom: '20px' }}>
                        <h1 className="page-title">το Προφίλ μου</h1>
                        <div className="actions">
                            {isEditing ? (
                                <>
                                    <button className="edit-btn save-btn" onClick={handleSave}><SaveIcon size={18} /> Αποθήκευση</button>
                                    <button className="edit-btn cancel-btn" onClick={handleCancel}><X size={18} /> Ακύρωση</button>
                                </>
                            ) : (
                                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                    <Edit size={18} /> Επεξεργασία
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="profile-content">
                        {/* --- Αριστερή Στήλη: Avatar --- */}
                        <div className="profile-left">
                            <div className="section-title">Φωτογραφία</div>
                            <div className="profile-img-box">
                                <img
                                    src={user.avatar || "/assets/avatars/default_user.png"}
                                    alt="Owner Profile"
                                    onError={(e) => { e.target.onerror = null; e.target.src = "/assets/avatars/default.png" }}
                                />
                                {isEditing && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', alignItems: 'center' }}>

                                        {/* Κουμπί Αλλαγής */}
                                        <button
                                            className="avatar-edit-overlay"
                                            style={{ margin: 0, width: '100%', justifyContent: 'center' }}
                                            onClick={() => fileInputRef.current.click()}
                                        >
                                            <CameraIcon size={16} /> Αλλαγή
                                        </button>

                                        {/* ΝΕΟ: Κουμπί Αφαίρεσης */}
                                        <button
                                            className="avatar-edit-overlay"
                                            style={{ margin: 0, width: '100%', justifyContent: 'center', color: '#e74c3c', borderColor: '#e74c3c' }}
                                            onClick={handleRemoveAvatar}
                                        >
                                            <Trash2 size={16} /> Αφαίρεση
                                        </button>

                                        {/* Κρυφό Input */}
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            style={{ display: 'none' }}
                                            accept="image/*"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* --- Δεξιά Στήλη: Στοιχεία --- */}
                        <div className="profile-right">

                            {/* --- 1. Προσωπικά Στοιχεία --- */}
                            <div>
                                <div className="section-title">Προσωπικά Στοιχεία</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Όνομα</div>
                                        <div className="info-value">
                                            {isEditing ? <input className="edit-input" value={user.name} onChange={(e) => handleChange(e.target.value, ['name'])} /> : user.name}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-label">Επώνυμο</div>
                                        <div className="info-value">
                                            {isEditing ? <input className="edit-input" value={user.surname} onChange={(e) => handleChange(e.target.value, ['surname'])} /> : user.surname}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-label">ΑΦΜ</div>
                                        <div className="info-value">
                                            {isEditing ? <input className="edit-input" value={user.afm} onChange={(e) => handleChange(e.target.value, ['afm'])} /> : user.afm}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* --- 2. Διεύθυνση Κατοικίας --- */}
                            <div>
                                <div className="section-title">Διεύθυνση Κατοικίας</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Οδός & Αριθμός</div>
                                        <div className="info-value">
                                            {isEditing ? (
                                                <input className="edit-input" value={user.address || ""} onChange={(e) => handleChange(e.target.value, ['address'])} placeholder="π.χ. Ερμού 15" />
                                            ) : (
                                                user.address || "-"
                                            )}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-label">Πόλη / Περιοχή</div>
                                        <div className="info-value">
                                            {isEditing ? (
                                                <input className="edit-input" value={user.city || ""} onChange={(e) => handleChange(e.target.value, ['city'])} placeholder="π.χ. Αθήνα" />
                                            ) : (
                                                user.city || "-"
                                            )}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-label">Τ.Κ.</div>
                                        <div className="info-value">
                                            {isEditing ? (
                                                <input className="edit-input" value={user.zip || ""} onChange={(e) => handleChange(e.target.value, ['zip'])} style={{ width: '100px' }} placeholder="12345" />
                                            ) : (
                                                user.zip || "-"
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* --- 3. Στοιχεία Επικοινωνίας --- */}
                            <div>
                                <div className="section-title">Στοιχεία Επικοινωνίας</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Τηλέφωνο</div>
                                        <div className="info-value">
                                            {isEditing ? (
                                                <input className="edit-input" type="tel" value={user.phone} onChange={(e) => handleChange(e.target.value, ['phone'])} />
                                            ) : (
                                                user.phone
                                            )}
                                        </div>
                                    </div>
                                    <div className="info-row">
                                        <div className="info-label">Email</div>
                                        <div className="info-value">
                                            {isEditing ? (
                                                <input className="edit-input" type="email" value={user.email} onChange={(e) => handleChange(e.target.value, ['email'])} />
                                            ) : (
                                                user.email
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default OwnerProfilePage;