import React, { useState, useEffect, useRef } from 'react';
import { X, SaveIcon, Edit, CameraIcon, Trash2 } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

import defaultUserImage from '../../assets/default_user.png';

const OwnerProfilePage = () => {
    const [user, setUser] = useState(null);
    const [originalUser, setOriginalUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});

    const fileInputRef = useRef(null);
    const API_URL = "http://localhost:5000/users";

    const nameRegex = /^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώ\s]+$/;
    const numberRegex = /^[0-9]+$/;

    useEffect(() => {
        const storedUserStr = localStorage.getItem('user');
        if (!storedUserStr) {
            setLoading(false);
            return;
        }

        const currentUserId = JSON.parse(storedUserStr).id;

        fetch(`${API_URL}/${currentUserId}`)
            .then(res => res.json())
            .then(data => {
                setUser(data);
                setOriginalUser(JSON.parse(JSON.stringify(data)));
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const validateField = (field, value) => {
        let error = '';

        if (!value) error = 'Υποχρεωτικό πεδίο';

        if ((field === 'name' || field === 'surname') && value && !nameRegex.test(value)) {
            error = 'Δεν επιτρέπονται αριθμοί';
        }

        if (field === 'afm') {
            if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
            else if (value.length !== 9) error = '9 ψηφία';
        }

        if ((field === 'zip' || field === 'phone') && value && !numberRegex.test(value)) {
            error = 'Μόνο αριθμοί';
        }

        setErrors(prev => ({ ...prev, [field]: error }));
    };

    const handleChange = (val, path) => {
        const field = path[path.length - 1];

        setUser(prev => {
            const newUser = { ...prev };
            let current = newUser;
            for (let i = 0; i < path.length - 1; i++) current = current[path[i]];
            current[field] = val;
            return newUser;
        });

        validateField(field, val);
    };

    const isFormValid =
        user &&
        ['name', 'surname', 'afm', 'address', 'city', 'zip', 'phone', 'email']
            .every(f => user[f] && !errors[f]);

    const handleSave = () => {
        fetch(`${API_URL}/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        }).then(() => {
            setOriginalUser(JSON.parse(JSON.stringify(user)));
            setIsEditing(false);
           // alert("Τα στοιχεία ενημερώθηκαν επιτυχώς!");
        });
    };

    const handleCancel = () => {
        setUser(JSON.parse(JSON.stringify(originalUser)));
        setErrors({});
        setIsEditing(false);
    };

    if (loading) return <div className="page-loading" style={{ padding: '50px', textAlign: 'center' }}>Φόρτωση προφίλ...</div>;
    if (!user) return <div className="page-error" style={{ padding: '50px', textAlign: 'center' }}>Παρακαλώ συνδεθείτε.</div>;

    const renderError = field =>
        isEditing && errors[field] && (
            <div style={{ color: 'red', fontSize: '0.75rem', marginTop: '4px' }}>
                {errors[field]}
            </div>
        );

const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);

    setUser(prev => ({
        ...prev,
        avatar: imageUrl
    }));
};


    return (
        <div className="landing-container">
            <Header />
            <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "το Προφίλ μου", url: null }]} />

            <div className="page-container" style={{backgroundColor: '#f8f9fa'}}>
                <OwnerNavbar />

                <div className="main-area">
                    <div style={{ marginBottom: '20px' }}>
                        <h1 className="page-title">το Προφίλ μου</h1>
                        <div className="actions">
                            {isEditing ? (
                                <>
                                    <button
                                        className="edit-btn save-btn"
                                        onClick={handleSave}
                                        disabled={!isFormValid}
                                        style={!isFormValid ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                                    >
                                        <SaveIcon size={18} /> Αποθήκευση
                                    </button>
                                    <button className="edit-btn cancel-btn" onClick={handleCancel}>
                                        <X size={18} /> Ακύρωση
                                    </button>
                                </>
                            ) : (
                                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                    <Edit size={18} /> Επεξεργασία
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="profile-content">
                        <div className="profile-left">
                            <div className="section-title">Φωτογραφία</div>
                            <div className="profile-img-box">
                                <img src={user.avatar || defaultUserImage} alt="Owner Profile" />
                                {isEditing && (
                                    <>
                                        <button
                                            className="avatar-edit-overlay"
                                            style={{ margin: 0, width: '100%', justifyContent: 'center' }}
                                            onClick={() => fileInputRef.current.click()}
                                        >
                                            <CameraIcon size={16} /> Αλλαγή
                                        </button>
                                        <p></p>
                                        <button
                                            className="avatar-edit-overlay"
                                            style={{ margin: 0, width: '100%', justifyContent: 'center', color: '#e74c3c', borderColor: '#e74c3c' }}
                                            onClick={() => handleChange('', ['avatar'])}
                                        >
                                            <Trash2 size={16} /> Αφαίρεση
                                        </button>
                                        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange}/>

                                    </>
                                )}
                            </div>
                        </div>

                        <div className="profile-right">

                            <div>
                                <div className="section-title">Προσωπικά Στοιχεία</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Όνομα</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.name} onChange={e => handleChange(e.target.value, ['name'])} />
                                                    {renderError('name')}
                                                </>
                                                : user.name}
                                        </div>
                                    </div>

                                    <div className="info-row">
                                        <div className="info-label">Επώνυμο</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.surname} onChange={e => handleChange(e.target.value, ['surname'])} />
                                                    {renderError('surname')}
                                                </>
                                                : user.surname}
                                        </div>
                                    </div>

                                    <div className="info-row">
                                        <div className="info-label">ΑΦΜ</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.afm} onChange={e => handleChange(e.target.value, ['afm'])} />
                                                    {renderError('afm')}
                                                </>
                                                : user.afm}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="section-title">Διεύθυνση Κατοικίας</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Οδός & Αριθμός</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.address || ""} onChange={e => handleChange(e.target.value, ['address'])} />
                                                    {renderError('address')}
                                                </>
                                                : user.address || "-"}
                                        </div>
                                    </div>

                                    <div className="info-row">
                                        <div className="info-label">Πόλη / Περιοχή</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.city || ""} onChange={e => handleChange(e.target.value, ['city'])} />
                                                    {renderError('city')}
                                                </>
                                                : user.city || "-"}
                                        </div>
                                    </div>

                                    <div className="info-row">
                                        <div className="info-label">Τ.Κ.</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" style={{ width: '100px' }} value={user.zip || ""} onChange={e => handleChange(e.target.value, ['zip'])} />
                                                    {renderError('zip')}
                                                </>
                                                : user.zip || "-"}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="section-title">Στοιχεία Επικοινωνίας</div>
                                <div className="info-panel">
                                    <div className="info-row">
                                        <div className="info-label">Τηλέφωνο</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.phone} onChange={e => handleChange(e.target.value, ['phone'])} />
                                                    {renderError('phone')}
                                                </>
                                                : user.phone}
                                        </div>
                                    </div>

                                    <div className="info-row">
                                        <div className="info-label">Email</div>
                                        <div className="info-value">
                                            {isEditing
                                                ? <>
                                                    <input className="edit-input" value={user.email} onChange={e => handleChange(e.target.value, ['email'])} />
                                                    {renderError('email')}
                                                </>
                                                : user.email}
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
