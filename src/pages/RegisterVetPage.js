import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import {
  User, BookOpen, MapPin, Phone, Lock,
  ArrowRight, ArrowLeft, Check
} from 'lucide-react';

const RegisterVetPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Breadcrumbs
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Κτηνίατρου", url: null }
  ];

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    afm: '',
    specialty: '',
    degree: '',
    experienceYears: '',
    description: '',
    clinicName: '',
    clinicAddress: '',
    clinicCity: '',
    clinicZip: '',
    mobilePhone: '',
    fixedPhone: '',
    email: '',
    username: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [passwordHints, setPasswordHints] = useState([]);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);


  // Regex
  const nameRegex = /^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώ\s]+$/;
  const numberRegex = /^[0-9]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (name, value) => {
    let error = '';

    if ((name === 'firstName' || name === 'lastName') && value && !nameRegex.test(value)) {
      error = 'Μόνο ελληνικοί ή αγγλικοί χαρακτήρες';
    }

    if (name === 'afm' && value) {
      if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
      else if (value.length !== 9) error = '9-ψήφιος αριθμός';
    }

    if ((name === 'clinicZip' || name === 'mobilePhone' || name === 'fixedPhone') && value) {
      if (!numberRegex.test(value)) error = 'Μόνο αριθμοί';
    }

    if (name === 'mobilePhone' && value.length !== 10) {
      error = '10 ψηφία';
    }

    if (name === 'experienceYears' && value && !numberRegex.test(value)) {
      error = 'Μόνο αριθμοί';
    }

    if (name === 'email' && value && !emailRegex.test(value)) {
      error = 'Μη έγκυρο email';
    }

    if (name === 'password') {
      const hints = [];
      if (!/[A-Za-z]/.test(value)) hints.push('τουλάχιστον ένα γράμμα');
      if (!/[0-9]/.test(value)) hints.push('τουλάχιστον έναν αριθμό');
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) hints.push(' τουλάχιστον έναν ειδικό χαρακτήρα');
      if (value.length < 8) hints.push('τουλάχιστον 8 χαρακτήρες');
      setPasswordHints(hints);
      error = hints.length ? 'Ο κωδικός πρέπει να έχει:' : '';
    }

    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  // Validation per step
  const step1Valid =
    formData.firstName &&
    formData.lastName &&
    formData.afm &&
    !errors.firstName &&
    !errors.lastName &&
    !errors.afm;

  const step2Valid =
    formData.specialty &&
    formData.degree &&
    !errors.experienceYears;

  const step3Valid =
    formData.clinicName &&
    formData.clinicAddress &&
    formData.clinicCity &&
    formData.clinicZip &&
    !errors.clinicZip;

  const step4Valid =
    formData.mobilePhone &&
    formData.email &&
    !errors.mobilePhone &&
    !errors.email;

  const step5Valid =
    formData.username &&
    formData.password &&
    !errors.password;

  const handleSubmit = e => {
    e.preventDefault();

    const newVet = {
      id: Date.now().toString(),
      role: 'vet',
      username: formData.username,
      password: formData.password,
      name: formData.firstName,
      surname: formData.lastName,
      email: formData.email,
      afm: formData.afm,
      phone: formData.mobilePhone,
      avatar: '',
      vet_details: {
        clinic_name: formData.clinicName,
        license_number: 'GR-' + Date.now().toString().slice(-6),
        address_info: {
          street: formData.clinicAddress,
          city: formData.clinicCity,
          zip: formData.clinicZip
        },
        education: {
          title: formData.specialty,
          start_year: formData.experienceYears,
          degrees: [
           formData.degree
          ]
        },
        phones: [
    {
      type: "Κινητό",
      number: formData.mobilePhone
    },
    ...(formData.fixedPhone
      ? [{ type: "Σταθερό", number: formData.fixedPhone }]
      : [])
  ],
      //  specialties: [formData.specialty],
        description: formData.description,
      }
    };

    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVet)
    }).then(res => {
      if (res.ok) {
        setRegistrationSuccess(true);
      } else {
        alert('Σφάλμα εγγραφής');
      }
    });
  };

  // Styles 
  const formGroup = { marginBottom: '26px' };
  const label = { display: 'block', fontWeight: '500', marginBottom: '4px' };
  const hint = { fontSize: '0.8rem', color: '#666', marginBottom: '6px' };
  const error = { color: 'red', fontSize: '0.8rem', marginTop: '4px' };
  const input = {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '2px solid #4CAF50'
  };
  const btn = {
    padding: '10px 20px',
    background: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  };
  const btnDisabled = { ...btn, opacity: 0.5, cursor: 'not-allowed' };
  const btnComplete = { ...btn, background: '#4CAF50', fontWeight: 'bold' };
  const btnDisabledComplete = { ...btnComplete, opacity: 0.5, cursor: 'not-allowed' };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto', background: '#fff', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          {registrationSuccess ? (
  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
    <Check size={64} color="#4CAF50" style={{ marginBottom: '20px' }} />
    
    <h2 style={{ color: '#4CAF50', marginBottom: '10px' }}>
      Η εγγραφή ολοκληρώθηκε επιτυχώς!
    </h2>

    <p style={{ color: '#555', marginBottom: '30px' }}>
      Ο λογαριασμός σας δημιουργήθηκε. Μπορείτε πλέον να συνδεθείτε.
    </p>

    <button
      onClick={() => navigate('/login')}
      style={{
        padding: '12px 28px',
        background: '#2196F3',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '1rem',
        cursor: 'pointer'
      }}
    >
      Μετάβαση στη Σύνδεση
    </button>
  </div>
) : (
  <>
    <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Εγγραφή Κτηνίατρου</h2>

          {/* Steps Progress */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '18px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
            {[
                { n: 1, i: <User size={18} />, l: 'Στοιχεία' },
                { n: 2, i: <BookOpen size={18} />, l: 'Σπουδές' },
                { n: 3, i: <MapPin size={18} />, l: 'Ιατρείο' },
                { n: 4, i: <Phone size={18} />, l: 'Επικοινωνία' },
                { n: 5, i: <Lock size={18} />, l: 'Κωδικοί' }
            ].map((s) => (
                <div key={s.n} style={{ zIndex: 1, textAlign: 'center', display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: step >= s.n ? '#2196F3' : '#eee', color: step >= s.n ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.i}</div>
                    <span style={{ fontSize: '0.75rem', marginTop: '5px', color: step >= s.n ? '#2196F3' : '#999', fontWeight: 'bold' }}>{s.l}</span>
                </div>
            ))}
          </div>

          {/* STEP 1 */}
          {step === 1 && (
            <>
              <div style={{ fontSize: '0.85rem', color: '#777' }}>* Υποχρεωτικά πεδία</div>
              <h3>Προσωπικά Στοιχεία</h3>

              {[
                { l: 'Όνομα *', n: 'firstName', h: '(μόνο ελληνικοί ή αγγλικοί χαρακτήρες)' },
                { l: 'Επώνυμο *', n: 'lastName', h: '(μόνο ελληνικοί ή αγγλικοί χαρακτήρες)' },
                { l: 'ΑΦΜ *', n: 'afm', h: '(9-ψήφιος αριθμός)' }
              ].map(f => (
                <div key={f.n} style={formGroup}>
                  <label style={label}>{f.l}</label>
                  <div style={hint}>{f.h}</div>
                  <input style={input} name={f.n} value={formData[f.n]} onChange={handleChange} />
                  {errors[f.n] && <div style={error}>{errors[f.n]}</div>}
                </div>
              ))}

              <div style={{ textAlign: 'right' }}>
                <button onClick={() => setStep(2)} style={step1Valid ? btn : btnDisabled}>Επόμενο <ArrowRight size={18} /></button>
              </div>
            </>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <>
              <h3>Σπουδές & Εμπειρία</h3>

              {[
                { l: 'Ειδικότητα *', n: 'specialty' },
                { l: 'Πτυχίο *', n: 'degree' },
                { l: 'Έτος έναρξης επαγγέλματος', n: 'experienceYears' }
              ].map(f => (
                <div key={f.n} style={formGroup}>
                  <label style={label}>{f.l}</label>
                  <input style={input} name={f.n} value={formData[f.n]} onChange={handleChange} />
                  {errors[f.n] && <div style={error}>{errors[f.n]}</div>}
                </div>
              ))}

              <div style={formGroup}>
                <label style={label}>Σύντομο Βιογραφικό</label>
                <textarea style={input} rows="3" name="description" value={formData.description} onChange={handleChange} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => setStep(1)} style={btn}><ArrowLeft size={18}/> Προηγούμενο</button>
                <button onClick={() => setStep(3)} style={step2Valid ? btn : btnDisabled}>Επόμενο <ArrowRight size={18}/></button>
              </div>
            </>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <>
              <h3>Ιατρείο</h3>

              {[
                { l: 'Όνομα Ιατρείου *', n: 'clinicName' },
                { l: 'Διεύθυνση *', n: 'clinicAddress' },
                { l: 'Πόλη *', n: 'clinicCity' },
                { l: 'Τ.Κ. *', n: 'clinicZip' }
              ].map(f => (
                <div key={f.n} style={formGroup}>
                  <label style={label}>{f.l}</label>
                  <input style={input} name={f.n} value={formData[f.n]} onChange={handleChange} />
                  {errors[f.n] && <div style={error}>{errors[f.n]}</div>}
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => setStep(2)} style={btn}><ArrowLeft size={18}/> Προηγούμενο</button>
                <button onClick={() => setStep(4)} style={step3Valid ? btn : btnDisabled}>Επόμενο <ArrowRight size={18}/></button>
              </div>
            </>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <>
              <h3>Επικοινωνία</h3>

              {[
                { l: 'Κινητό *', n: 'mobilePhone' },
                { l: 'Σταθερό', n: 'fixedPhone' },
                { l: 'Email *', n: 'email' }
              ].map(f => (
                <div key={f.n} style={formGroup}>
                  <label style={label}>{f.l}</label>
                  <input style={input} name={f.n} value={formData[f.n]} onChange={handleChange} />
                  {errors[f.n] && <div style={error}>{errors[f.n]}</div>}
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => setStep(3)} style={btn}><ArrowLeft size={18}/> Προηγούμενο</button>
                <button onClick={() => setStep(5)} style={step4Valid ? btn : btnDisabled}>Επόμενο <ArrowRight size={18}/></button>
              </div>
            </>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <form onSubmit={handleSubmit}>
              <h3>Σύνδεση</h3>

              {['username', 'password'].map(f => (
                <div key={f} style={formGroup}>
                  <label style={label}>{f === 'username' ? 'Username *' : 'Κωδικός *'}</label>
                  <input
                    type={f === 'password' ? 'password' : 'text'}
                    style={input}
                    name={f}
                    value={formData[f]}
                    onChange={handleChange}
                  />
                  {errors[f] && <div style={error}>{errors[f]}</div>}
                </div>
              ))}

              {passwordHints.length > 0 && (
                <ul style={{ color: 'red', fontSize: '0.8rem' }}>
                  {passwordHints.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => setStep(4)} style={btn}><ArrowLeft size={18}/> Προηγούμενο</button>
                <button type="submit" style={step5Valid ? btnComplete : btnDisabledComplete} disabled={!step5Valid}>
                  Ολοκλήρωση <Check size={18}/>
                </button>
              </div>
            </form>
          )}
  </>
)}

          

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegisterVetPage;