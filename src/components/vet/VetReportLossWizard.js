import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Check, Calendar, Phone, MapPin, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix Leaflet Icons
let DefaultIcon = L.icon({
    iconUrl: icon, shadowUrl: iconShadow,
    iconSize: [25, 41], iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationPicker = ({ onLocationSelect, initialPos }) => {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                .then(res => res.json())
                .then(data => {
                    let address = "Άγνωστη τοποθεσία";
                    if (data && data.display_name) {
                        address = data.display_name.split(',').slice(0, 2).join(',');
                    }
                    onLocationSelect(lat, lng, address);
                });
        }
    });
    return initialPos && initialPos.lat ? <Marker position={[initialPos.lat, initialPos.lng]} /> : null;
};

const VetReportLossWizard = ({ pet, owner, onCancel, onComplete }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        location: owner.address || '',
        lat: 37.98,
        lng: 23.72,
        contactPhone: owner.phone || '',
        contactPhone: owner.phone || '',
        comments: ''
    });

    const [successOwner, setSuccessOwner] = useState(null);

    const updates = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Update Pet Status in Owner Record
            const updatedPet = { ...pet, status: 'missing' };
            const updatedOwner = { ...owner };
            updatedOwner.owner_details.pets = updatedOwner.owner_details.pets.map(p =>
                p.pet_id === pet.pet_id ? updatedPet : p
            );

            await fetch(`http://localhost:5000/users/${owner.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedOwner)
            });

            // 2. Create Missing Pet Record (/pets)
            // Ensure we map fields to match MissingPetsPage expectation
            const missingPetRecord = {
                ...updatedPet,
                id: updatedPet.pet_id,
                ownerPhone: formData.contactPhone,
                date: formData.date,
                location: formData.location,
                lat: formData.lat,
                lng: formData.lng,
                status: 'missing'
            };

            await fetch('http://localhost:5000/pets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(missingPetRecord)
            });

            setSuccessOwner(updatedOwner);
            setStep(4);
        } catch (err) {
            console.error(err);
            setError('Η δήλωση απώλειας απέτυχε.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wizard-container" style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '700px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#e67e22', marginBottom: '10px' }}>Δήλωση Απώλειας</h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 1 ? '#e67e22' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 2 ? '#e67e22' : '#ecf0f1' }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: step >= 3 ? '#e67e22' : '#ecf0f1' }}></div>
                </div>
            </div>

            {/* Step 1: Verify Pet */}
            {step === 1 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#555' }}>Στοιχεία Ζώου</h3>
                    <div style={{ display: 'flex', gap: '20px', background: '#fcfcfc', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
                        <img src={pet.image || '/assets/paw-placeholder.png'} alt={pet.name} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} onError={e => e.target.style.display = 'none'} />
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{pet.name}</div>
                            <div>Microchip: {pet.microchip}</div>
                            <div>Ράτσα: {pet.breed}</div>
                            <div>Χρώμα: {pet.color}</div>
                        </div>
                    </div>
                    <p style={{ marginTop: '20px', color: '#666', fontStyle: 'italic' }}>
                        Επιβεβαιώστε ότι πρόκειται για το σωστό ζώο πριν συνεχίσετε.
                    </p>
                </div>
            )}

            {/* Step 2: Details */}
            {step === 2 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#555' }}>Συνθήκες Απώλειας</h3>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Ημερομηνία Απώλειας</label>
                        <div style={{ position: 'relative' }}>
                            <Calendar size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
                            <input
                                type="date"
                                className="green-border-input"
                                style={{ width: '100%', paddingLeft: '35px' }}
                                value={formData.date}
                                onChange={e => updates('date', e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Τηλέφωνο Επικοινωνίας</label>
                        <div style={{ position: 'relative' }}>
                            <Phone size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
                            <input
                                type="text"
                                className="green-border-input"
                                style={{ width: '100%', paddingLeft: '35px' }}
                                value={formData.contactPhone}
                                onChange={e => updates('contactPhone', e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Τοποθεσία (Επιλογή στο χάρτη)</label>
                        <div style={{ height: '300px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ddd', marginBottom: '10px' }}>
                            <MapContainer center={[37.98, 23.72]} zoom={10} style={{ height: '100%' }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <LocationPicker
                                    onLocationSelect={(lat, lng, loc) => {
                                        updates('lat', lat);
                                        updates('lng', lng);
                                        updates('location', loc);
                                    }}
                                    initialPos={{ lat: formData.lat, lng: formData.lng }}
                                />
                            </MapContainer>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <MapPin size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
                            <input
                                type="text"
                                className="green-border-input"
                                value={formData.location}
                                readOnly
                                style={{ width: '100%', paddingLeft: '35px', background: '#f9f9f9' }}
                                placeholder="Η διεύθυνση θα εμφανιστεί εδώ..."
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <div style={{ background: '#FFF3E0', padding: '20px', borderRadius: '8px', border: '1px solid #FFE0B2' }}>
                        <h3 style={{ marginTop: 0, color: '#E65100' }}>Επισκόπηση Δήλωσης</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px' }}>
                            <div style={{ fontWeight: 'bold' }}>Ζώο:</div><div>{pet.name}</div>
                            <div style={{ fontWeight: 'bold' }}>Ημερομηνία:</div><div>{formData.date}</div>
                            <div style={{ fontWeight: 'bold' }}>Τηλέφωνο:</div><div>{formData.contactPhone}</div>
                            <div style={{ fontWeight: 'bold' }}>Περιοχή:</div><div>{formData.location}</div>
                        </div>
                        <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#E65100' }}>
                            <AlertTriangle size={16} style={{ verticalAlign: 'middle' }} /> Το ζώο θα καταχωρηθεί στη δημόσια λίστα αγνοουμένων.
                        </div>
                    </div>
                    {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
                <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s', padding: '20px 0' }}>
                    <div style={{ width: '80px', height: '80px', background: '#d4edda', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                        <Check size={40} color="#155724" />
                    </div>
                    <h3 style={{ color: '#155724', marginBottom: '10px' }}>Επιτυχής Καταχώρηση!</h3>
                    <p style={{ color: '#555', marginBottom: '30px' }}>
                        Η δήλωση απώλειας για το ζώο <strong>{pet.name}</strong> ολοκληρώθηκε.
                    </p>
                    <button
                        onClick={() => onComplete(successOwner)}
                        style={{ padding: '12px 30px', border: 'none', background: '#27ae60', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                    >
                        Κλείσιμο
                    </button>
                </div>
            )}

            {/* Buttons (Hide on Success Step) */}
            {step < 4 && (
                <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={onCancel} style={{ padding: '10px 20px', border: 'none', background: '#f1f2f6', color: '#7f8c8d', borderRadius: '6px', cursor: 'pointer' }}>Ακύρωση</button>

                    <div>
                        {step > 1 && (
                            <button onClick={() => setStep(step - 1)} style={{ marginRight: '10px', padding: '10px 20px', border: '1px solid #ddd', background: 'white', color: '#666', borderRadius: '6px', cursor: 'pointer' }}>
                                <ChevronLeft size={16} /> Πίσω
                            </button>
                        )}

                        {step < 3 ? (
                            <button onClick={() => setStep(step + 1)} style={{ padding: '10px 20px', border: 'none', background: '#e67e22', color: 'white', borderRadius: '6px', cursor: 'pointer' }}>
                                Επόμενο <ChevronRight size={16} />
                            </button>
                        ) : (
                            <button onClick={handleSubmit} disabled={loading} style={{ padding: '10px 20px', border: 'none', background: '#d35400', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                {loading ? 'Υποβολή...' : <><Check size={16} /> Οριστικοποίηση</>}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VetReportLossWizard;
