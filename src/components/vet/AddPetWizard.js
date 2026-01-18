import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, PawPrint } from 'lucide-react';
import '../../styles/SubPages.css';

const AddPetWizard = ({ onCancel, onComplete }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        species: 'dog',
        breed: '',
        gender: 'male',
        microchip: '',
        color: '',
        birth_date: '',
        weight_kg: 'Μικρό (< 10 κιλά)',
        image: ''
    });
    const [errors, setErrors] = useState({});

    const updates = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updates('image', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const validateStep = (step) => {
        const newErrors = {};
        if (step === 1) {
            if (!formData.name.trim()) newErrors.name = 'Το όνομα είναι υποχρεωτικό';
            if (!formData.breed.trim()) newErrors.breed = 'Η ράτσα είναι υποχρεωτική';
            if (!formData.microchip) newErrors.microchip = 'Το microchip είναι υποχρεωτικό';
            else if (!/^\d{15}$/.test(formData.microchip)) newErrors.microchip = '15 ψηφία';
        }
        if (step === 2) {
            if (!formData.color.trim()) newErrors.color = 'Το χρώμα είναι υποχρεωτικό';
            if (!formData.birth_date) newErrors.birth_date = 'Η ημ/νία γέννησης είναι υποχρεωτική';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => setCurrentStep(prev => prev - 1);

    const handleSubmit = () => {
        onComplete(formData);
    };

    const progress = currentStep === 1 ? 33 : currentStep === 2 ? 66 : 100;

    return (
        <div className="wizard-container" style={{ padding: '20px', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            {/* Progress Bar */}
            <div style={{ marginBottom: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: '#666' }}>
                    <span style={{ fontWeight: currentStep >= 1 ? 'bold' : 'normal', color: currentStep >= 1 ? '#2c3e50' : '#ccc' }}>1. Βασικά Στοιχεία</span>
                    <span style={{ fontWeight: currentStep >= 2 ? 'bold' : 'normal', color: currentStep >= 2 ? '#2c3e50' : '#ccc' }}>2. Λεπτομέρειες</span>
                    <span style={{ fontWeight: currentStep >= 3 ? 'bold' : 'normal', color: currentStep >= 3 ? '#2c3e50' : '#ccc' }}>3. Επισκόπηση</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, height: '100%', background: '#4CAF50', transition: 'width 0.3s ease' }} />
                </div>
            </div>

            <h3 style={{ marginBottom: '20px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PawPrint size={20} color="#e67e22" />
                {currentStep === 1 && 'Βασικά Στοιχεία Κατοικιδίου'}
                {currentStep === 2 && 'Επιπλέον Πληροφορίες'}
                {currentStep === 3 && 'Επισκόπηση & Καταχώρηση'}
            </h3>

            <div className="wizard-content" style={{ minHeight: '300px' }}>
                {currentStep === 1 && (
                    <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label>Όνομα *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => updates('name', e.target.value)}
                                className={errors.name ? 'error-input' : ''}
                            />
                            {errors.name && <span className="error-text" style={{ color: 'red', fontSize: '0.8rem' }}>{errors.name}</span>}
                        </div>

                        <div className="form-group">
                            <label>Microchip *</label>
                            <input
                                type="text"
                                value={formData.microchip}
                                onChange={e => {
                                    if (!/^\d*$/.test(e.target.value)) return;
                                    if (e.target.value.length > 15) return;
                                    updates('microchip', e.target.value);
                                }}
                                placeholder="15 ψηφία"
                                className={errors.microchip ? 'error-input' : ''}
                            />
                            {errors.microchip && <span className="error-text" style={{ color: 'red', fontSize: '0.8rem' }}>{errors.microchip}</span>}
                        </div>

                        <div className="form-group">
                            <label>Είδος</label>
                            <select value={formData.species} onChange={e => updates('species', e.target.value)}>
                                <option value="dog">Σκύλος</option>
                                <option value="cat">Γάτα</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Ράτσα *</label>
                            <input
                                type="text"
                                value={formData.breed}
                                onChange={e => updates('breed', e.target.value)}
                                className={errors.breed ? 'error-input' : ''}
                            />
                            {errors.breed && <span className="error-text" style={{ color: 'red', fontSize: '0.8rem' }}>{errors.breed}</span>}
                        </div>

                        <div className="form-group">
                            <label>Φύλο</label>
                            <select value={formData.gender} onChange={e => updates('gender', e.target.value)}>
                                <option value="male">Αρσενικό</option>
                                <option value="female">Θηλυκό</option>
                            </select>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label>Χρώμα *</label>
                            <input
                                type="text"
                                value={formData.color}
                                onChange={e => updates('color', e.target.value)}
                                className={errors.color ? 'error-input' : ''}
                            />
                            {errors.color && <span className="error-text" style={{ color: 'red', fontSize: '0.8rem' }}>{errors.color}</span>}
                        </div>

                        <div className="form-group">
                            <label>Ημερομηνία Γέννησης *</label>
                            <input
                                type="date"
                                value={formData.birth_date}
                                onChange={e => updates('birth_date', e.target.value)}
                                className={errors.birth_date ? 'error-input' : ''}
                            />
                            {errors.birth_date && <span className="error-text" style={{ color: 'red', fontSize: '0.8rem' }}>{errors.birth_date}</span>}
                        </div>

                        <div className="form-group">
                            <label>Βάρος</label>
                            <select value={formData.weight_kg} onChange={e => updates('weight_kg', e.target.value)}>
                                <option value="Μικρό (< 10 κιλά)">Μικρό (&lt; 10 κιλά)</option>
                                <option value="Μεσαίο (10 - 25 κιλά)">Μεσαίο (10 - 25 κιλά)</option>
                                <option value="Μεγάλο (> 25 κιλά)">Μεγάλο (&gt; 25 κιλά)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Φωτογραφία</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                style={{ marginTop: '5px' }}
                            />
                            {formData.image && (
                                <div style={{ marginTop: '10px' }}>
                                    <img src={formData.image} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="review-step" style={{ background: '#f8f9fa', padding: '15px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p><strong>Όνομα:</strong> {formData.name}</p>
                            <p><strong>Είδος:</strong> {formData.species === 'dog' ? 'Σκύλος' : 'Γάτα'}</p>
                            <p><strong>Ράτσα:</strong> {formData.breed}</p>
                            <p><strong>Φύλο:</strong> {formData.gender === 'male' ? 'Αρσενικό' : 'Θηλυκό'}</p>
                            <p><strong>Microchip:</strong> {formData.microchip}</p>
                            <p><strong>Χρώμα:</strong> {formData.color}</p>
                            <p><strong>Ημ/νία Γέννησης:</strong> {formData.birth_date}</p>
                            <p><strong>Βάρος:</strong> {formData.weight_kg}</p>
                        </div>
                        {formData.image && (
                            <div style={{ marginLeft: '20px' }}>
                                <img src={formData.image} alt="Pet" style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px', border: '2px solid #ddd' }} />
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="wizard-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                {currentStep === 1 && (
                    <button onClick={onCancel} style={{ padding: '8px 16px', background: 'none', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}>
                        Ακύρωση
                    </button>
                )}

                {currentStep > 1 && (
                    <button onClick={handleBack} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 16px', background: '#fff', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}>
                        <ChevronLeft size={16} /> Πίσω
                    </button>
                )}

                {currentStep < 3 ? (
                    <button onClick={handleNext} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 16px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Επόμενο <ChevronRight size={16} />
                    </button>
                ) : (
                    <button onClick={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        <Check size={16} /> Καταχώρηση
                    </button>
                )}
            </div>
        </div>
    );
};

export default AddPetWizard;
