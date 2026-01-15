import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { User, BookOpen, MapPin, Phone, Lock, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const RegisterVetPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  // --- BREADCRUMBS LOGIC (Δικό σου) ---
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Κτηνίατρου", url: null }
  ];

  // --- STATE ---
  const [step, setStep] = useState(1); 
  // 1: Προσωπικά, 2: Σπουδές, 3: Ιατρείο, 4: Επικοινωνία, 5: Σύνδεση

  const [formData, setFormData] = useState({
    // Step 1
    firstName: '', lastName: '', afm: '', 
    // Step 2
    specialty: '', degree: '', experienceYears: '', description: '', 
    // Step 3
    clinicName: '', clinicAddress: '', clinicCity: '', clinicZip: '',
    // Step 4
    mobilePhone: '', fixedPhone: '', email: '',
    // Step 5
    username: '', password: '', 
    role: 'vet' // Σταθερό
  });

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newVet = { ...formData, id: Date.now().toString() };

    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVet)
    })
    .then(res => {
      if (res.ok) {
        alert('Η εγγραφή κτηνιάτρου ολοκληρώθηκε! Παρακαλώ συνδεθείτε.');
        navigate('/login');
      } else {
        alert('Σφάλμα κατά την εγγραφή.');
      }
    })
    .catch(err => console.error("Error:", err));
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        
        <div style={{ maxWidth: '700px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          
          <h2 style={{ textAlign: 'center', color: '#00695c', marginBottom: '30px' }}>Εγγραφή Κτηνιάτρου</h2>

          {/* --- PROGRESS BAR (5 STEPS) --- */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
            {/* Background Line */}
            <div style={{ position: 'absolute', top: '18px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
            
            {/* Step Indicators */}
            {[
                { num: 1, icon: <User size={18} />, label: 'Στοιχεία' },
                { num: 2, icon: <BookOpen size={18} />, label: 'Σπουδές' },
                { num: 3, icon: <MapPin size={18} />, label: 'Ιατρείο' },
                { num: 4, icon: <Phone size={18} />, label: 'Επαφή' },
                { num: 5, icon: <Lock size={18} />, label: 'Κωδικοί' }
            ].map((s) => (
                <div key={s.num} style={{ zIndex: 1, textAlign: 'center', display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div style={{ 
                        width: '36px', height: '36px', borderRadius: '50%', 
                        background: step >= s.num ? '#2196F3' : '#eee', 
                        color: step >= s.num ? 'white' : '#777',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s'
                    }}>
                        {s.icon}
                    </div>
                    <span style={{ fontSize: '0.75rem', marginTop: '5px', color: step >= s.num ? '#2196F3' : '#999', fontWeight: 'bold' }}>{s.label}</span>
                </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* --- STEP 1: PERSONAL --- */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', color: '#555' }}>Προσωπικά Στοιχεία</h3>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <input name="firstName" placeholder="Όνομα *" required className="green-border-input" style={{flex:1}} value={formData.firstName} onChange={handleChange} />
                    <input name="lastName" placeholder="Επώνυμο *" required className="green-border-input" style={{flex:1}} value={formData.lastName} onChange={handleChange} />
                </div>
                <input name="afm" placeholder="ΑΦΜ *" required className="green-border-input" value={formData.afm} onChange={handleChange} />
                
                <div style={{ textAlign: 'right', marginTop: '20px' }}>
                    <button type="button" className="btn-primary" onClick={() => setStep(2)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        Επόμενο <ArrowRight size={18} />
                    </button>
                </div>
              </div>
            )}

            {/* --- STEP 2: EDUCATION --- */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', color: '#555' }}>Σπουδές & Εμπειρία</h3>
                
                <input name="specialty" placeholder="Ειδικότητα (π.χ. Χειρουργός, Παθολόγος) *" required className="green-border-input" value={formData.specialty} onChange={handleChange} />
                <input name="degree" placeholder="Πανεπιστήμιο / Τίτλος Σπουδών *" required className="green-border-input" value={formData.degree} onChange={handleChange} />
                <input name="experienceYears" placeholder="Έτη Προϋπηρεσίας" type="number" className="green-border-input" value={formData.experienceYears} onChange={handleChange} />
                <textarea name="description" placeholder="Σύντομη περιγραφή / Βιογραφικό..." className="green-border-input" rows="3" value={formData.description} onChange={handleChange} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(1)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={18} /> Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(3)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>Επόμενο <ArrowRight size={18} /></button>
                </div>
              </div>
            )}

            {/* --- STEP 3: CLINIC --- */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', color: '#555' }}>Στοιχεία Ιατρείου</h3>
                
                <input name="clinicName" placeholder="Όνομα Ιατρείου / Κλινικής *" required className="green-border-input" value={formData.clinicName} onChange={handleChange} />
                <input name="clinicAddress" placeholder="Διεύθυνση Ιατρείου *" required className="green-border-input" value={formData.clinicAddress} onChange={handleChange} />
                <div style={{ display: 'flex', gap: '15px' }}>
                    <input name="clinicCity" placeholder="Πόλη *" required className="green-border-input" style={{flex:2}} value={formData.clinicCity} onChange={handleChange} />
                    <input name="clinicZip" placeholder="Τ.Κ. *" required className="green-border-input" style={{flex:1}} value={formData.clinicZip} onChange={handleChange} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(2)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={18} /> Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(4)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>Επόμενο <ArrowRight size={18} /></button>
                </div>
              </div>
            )}

            {/* --- STEP 4: CONTACT --- */}
            {step === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', color: '#555' }}>Στοιχεία Επικοινωνίας</h3>
                
                <input name="mobilePhone" placeholder="Κινητό Τηλέφωνο *" required className="green-border-input" value={formData.mobilePhone} onChange={handleChange} />
                <input name="fixedPhone" placeholder="Σταθερό Τηλέφωνο" className="green-border-input" value={formData.fixedPhone} onChange={handleChange} />
                <input name="email" type="email" placeholder="Email *" required className="green-border-input" value={formData.email} onChange={handleChange} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(3)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={18} /> Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(5)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>Επόμενο <ArrowRight size={18} /></button>
                </div>
              </div>
            )}

            {/* --- STEP 5: LOGIN --- */}
            {step === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', color: '#555' }}>Ασφάλεια Λογαριασμού</h3>
                <div style={{ background: '#e0f2f1', padding: '15px', borderRadius: '8px', marginBottom: '10px', fontSize: '0.9rem', color: '#00695c' }}>
                  Ορίστε το όνομα χρήστη και τον κωδικό που θα χρησιμοποιείτε για να συνδέεστε στο PetHealth.
                </div>

                <input name="username" placeholder="Όνομα Χρήστη (Username) *" required className="green-border-input" value={formData.username} onChange={handleChange} />
                <input name="password" type="password" placeholder="Κωδικός (Password) *" required className="green-border-input" value={formData.password} onChange={handleChange} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(4)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={18} /> Πίσω</button>
                    <button type="submit" className="btn-primary" style={{ padding: '12px 25px', borderRadius: '8px', background: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight:'bold' }}>
                        <Check size={18} /> Ολοκλήρωση
                    </button>
                </div>
              </div>
            )}

          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegisterVetPage;