import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { User, Phone, Lock, Check, ArrowRight, ArrowLeft } from 'lucide-react';

const RegisterOwnerPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Breadcrumbs
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Ιδιοκτήτη", url: null }
  ];

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    afm: '',
    address: '',
    city: '',
    zip: '',
    mobilePhone: '',
    fixedPhone: '',
    email: '',
    username: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [passwordHints, setPasswordHints] = useState([]);

  // Regex
  const nameRegex = /^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώ\s]+$/;
  const numberRegex = /^[0-9]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (name, value) => {
    let error = '';

    if ((name === 'firstName' || name === 'lastName') && value && !nameRegex.test(value)) {
      error = 'Δεν επιτρέπονται αριθμοί ή σύμβολα';
    }

    if (name === 'afm' && value) {
      if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
      else if (value.length !== 9) error = '9-ψήφιος αριθμός';
    }

    if (name === 'zip' && value && !numberRegex.test(value)) {
      error = 'Μόνο αριθμοί';
    }

    if (name === 'mobilePhone' && value) {
      if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
      else if (value.length !== 10) error = '10 ψηφία';
    }

    if (name === 'fixedPhone' && value && !numberRegex.test(value)) {
      error = 'Μόνο αριθμοί';
    }

    if (name === 'email' && value && !emailRegex.test(value)) {
      error = 'Μη έγκυρο email';
    }

    if (name === 'password') {
      const hints = [];
      if (!/[A-Za-z]/.test(value)) hints.push('τουλάχιστον ένα γράμμα');
      if (!/[0-9]/.test(value)) hints.push('τουλάχιστον ένας αριθμός');
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) hints.push('τουλάχιστον ένας ειδικός χαρακτήρας');
      if (value.length < 8) hints.push('τουλάχιστον 8 χαρακτήρες');

      setPasswordHints(hints);

      if (hints.length > 0) error = 'Δες τα παρακάτω σημεία';
      else error = '';
    }

    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const isStep1Valid =
    formData.firstName &&
    formData.lastName &&
    formData.afm &&
    formData.address &&
    formData.city &&
    formData.zip &&
    !errors.firstName &&
    !errors.lastName &&
    !errors.afm &&
    !errors.zip;

  const isStep2Valid =
    formData.mobilePhone &&
    formData.email &&
    !errors.mobilePhone &&
    !errors.email;

  const isStep3Valid =
    formData.username &&
    formData.password &&
    !errors.password;

  const handleSubmit = e => {
    e.preventDefault();

    const newUser = {
      id: Date.now().toString(),
      role: 'owner',
      username: formData.username,
      password: formData.password,
      full_name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      afm: formData.afm,
      phone: formData.mobilePhone,
      address: formData.address,
      city: formData.city,
      zip: formData.zip,
      avatar: '',
      owner_details: {
        pets: []
      }
    };

    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    })
      .then(res => {
        if (res.ok) {
          alert('Η εγγραφή ολοκληρώθηκε! Παρακαλώ συνδεθείτε.');
          navigate('/login');
        } else {
          alert('Πρόβλημα στην εγγραφή.');
        }
      })
      .catch(err => console.error(err));
  };

  const formGroup = { marginBottom: '28px' };
  const labelStyle = { display: 'block', fontWeight: '500', marginBottom: '4px' };
  const hintStyle = { fontSize: '0.8rem', color: '#666', marginBottom: '6px' };
  const errorStyle = { color: 'red', fontSize: '0.8rem', marginTop: '4px' };
  const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '2px solid #118315' };
  const btnPrimary = { padding: '10px 20px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' };
  const btnComplete = { ...btnPrimary, background: '#4CAF50', fontWeight: 'bold' };
  const btnDisabled = { ...btnPrimary, opacity: 0.5, cursor: 'not-allowed' };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: '#fff', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>Εγγραφή Ιδιοκτήτη</h2>

          {/* Progress Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '20px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
            {[{ s: 1, i: <User size={20} />, t: 'Στοιχεία' },
              { s: 2, i: <Phone size={20} />, t: 'Επικοινωνία' },
              { s: 3, i: <Lock size={20} />, t: 'Κωδικοί' }
            ].map(item => (
              <div key={item.s} style={{ zIndex: 1, textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: step >= item.s ? '#2196F3' : '#eee', color: step >= item.s ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>{item.i}</div>
                <span style={{ fontSize: '0.8rem', color: step >= item.s ? '#2196F3' : '#999', fontWeight: 'bold' }}>{item.t}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* STEP 1 */}
            {step === 1 && (
              <>
                <div style={{ fontSize: '0.85rem', color: '#777', marginBottom: '6px' }}>* Υποχρεωτικά πεδία</div>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Προσωπικά Στοιχεία</h3>

                <div style={formGroup}>
                  <label style={labelStyle}>Όνομα *</label>
                  <div style={hintStyle}>(μόνο ελληνικοί ή αγγλικοί χαρακτήρες)</div>
                  <input style={inputStyle} name="firstName" onChange={handleChange} />
                  {errors.firstName && <div style={errorStyle}>{errors.firstName}</div>}
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Επώνυμο *</label>
                  <div style={hintStyle}>(μόνο ελληνικοί ή αγγλικοί χαρακτήρες)</div>
                  <input style={inputStyle} name="lastName" onChange={handleChange} />
                  {errors.lastName && <div style={errorStyle}>{errors.lastName}</div>}
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>ΑΦΜ *</label>
                  <div style={hintStyle}>(9-ψήφιος αριθμός)</div>
                  <input style={inputStyle} name="afm" onChange={handleChange} />
                  {errors.afm && <div style={errorStyle}>{errors.afm}</div>}
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Διεύθυνση *</label>
                  <input style={inputStyle} name="address" onChange={handleChange} />
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Πόλη *</label>
                  <input style={inputStyle} name="city" onChange={handleChange} />
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Τ.Κ. *</label>
                  <input style={inputStyle} name="zip" onChange={handleChange} />
                  {errors.zip && <div style={errorStyle}>{errors.zip}</div>}
                </div>

                <div style={{ textAlign: 'right', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(2)} style={isStep1Valid ? btnPrimary : btnDisabled}>Επόμενο <ArrowRight size={18} /></button>
                </div>
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                <div style={{ fontSize: '0.85rem', color: '#777', marginBottom: '6px' }}>* Υποχρεωτικά πεδία</div>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Στοιχεία Επικοινωνίας</h3>

                <div style={formGroup}>
                  <label style={labelStyle}>Κινητό τηλέφωνο *</label>
                  <input style={inputStyle} name="mobilePhone" onChange={handleChange} />
                  {errors.mobilePhone && <div style={errorStyle}>{errors.mobilePhone}</div>}
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Σταθερό τηλέφωνο</label>
                  <input style={inputStyle} name="fixedPhone" onChange={handleChange} />
                  {errors.fixedPhone && <div style={errorStyle}>{errors.fixedPhone}</div>}
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Email *</label>
                  <input style={inputStyle} name="email" onChange={handleChange} />
                  {errors.email && <div style={errorStyle}>{errors.email}</div>}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(1)} style={btnPrimary}><ArrowLeft size={18}/> Προηγούμενο</button>
                  <button type="button" onClick={() => setStep(3)} style={isStep2Valid ? btnPrimary : btnDisabled}>Επόμενο <ArrowRight size={18} /></button>
                </div>
              </>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <>
                <div style={{ fontSize: '0.85rem', color: '#777', marginBottom: '6px' }}>* Υποχρεωτικά πεδία</div>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Στοιχεία Σύνδεσης</h3>

                <div style={formGroup}>
                  <label style={labelStyle}>Όνομα χρήστη *</label>
                  <input style={inputStyle} name="username" onChange={handleChange} />
                </div>

                <div style={formGroup}>
                  <label style={labelStyle}>Κωδικός *</label>
                  <input type="password" style={inputStyle} name="password" onChange={handleChange} />
                  {errors.password && <div style={errorStyle}>{errors.password}</div>}
                  {passwordHints.length > 0 && (
                    <ul style={{ color: 'red', fontSize: '0.8rem', marginTop: '4px', paddingLeft: '20px' }}>
                      {passwordHints.map((h, i) => <li key={i}>{h}</li>)}
                    </ul>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(2)} style={btnPrimary}><ArrowLeft size={18}/> Προηγούμενο</button>
                  <button type="submit" disabled={!isStep3Valid} style={isStep3Valid ? btnComplete : btnDisabled}>Ολοκλήρωση <Check size={18} /></button>
                </div>
              </>
            )}

          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegisterOwnerPage;
