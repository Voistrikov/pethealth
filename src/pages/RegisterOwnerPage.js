import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { User, Phone, Lock, Check, ArrowRight, ArrowLeft } from 'lucide-react'; // Εικονίδια

const RegisterOwnerPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  // --- BREADCRUMBS LOGIC (Δικό σου) ---
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Ιδιοκτήτη", url: null }
  ];

  // --- STATE ΦΟΡΜΑΣ ---
  const [step, setStep] = useState(1); // 1: Προσωπικά, 2: Επικοινωνία, 3: Σύνδεση
  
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
    password: '', 
    role: 'owner' // Σημαντικό: Καθορίζει ότι είναι Ιδιοκτήτης
  });

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Δημιουργία τελικού αντικειμένου με μοναδικό ID
    const newUser = { ...formData, id: Date.now().toString() };

    // Αποστολή στη βάση (json-server)
    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    })
    .then(res => {
      if (res.ok) {
        alert('Η εγγραφή ολοκληρώθηκε επιτυχώς! Παρακαλώ συνδεθείτε.');
        navigate('/login'); // Ανακατεύθυνση στη σύνδεση
      } else {
        alert('Υπήρξε ένα πρόβλημα κατά την εγγραφή.');
      }
    })
    .catch(err => console.error("Error:", err));
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        
        <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          
          <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>Εγγραφή Ιδιοκτήτη</h2>

          {/* --- PROGRESS BAR (WIZARD STEPS) --- */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
            {/* Γραμμή φόντου */}
            <div style={{ position: 'absolute', top: '20px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
            
            {/* Step 1 */}
            <div style={{ zIndex: 1, textAlign: 'center' }}>
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                background: step >= 1 ? '#2196F3' : '#eee', color: step >= 1 ? 'white' : '#777',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', transition: 'all 0.3s'
              }}>
                <User size={20} />
              </div>
              <span style={{ fontSize: '0.8rem', color: step >= 1 ? '#2196F3' : '#999', fontWeight: 'bold' }}>Στοιχεία</span>
            </div>

            {/* Step 2 */}
            <div style={{ zIndex: 1, textAlign: 'center' }}>
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                background: step >= 2 ? '#2196F3' : '#eee', color: step >= 2 ? 'white' : '#777',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', transition: 'all 0.3s'
              }}>
                <Phone size={20} />
              </div>
              <span style={{ fontSize: '0.8rem', color: step >= 2 ? '#2196F3' : '#999', fontWeight: 'bold' }}>Επικοινωνία</span>
            </div>

            {/* Step 3 */}
            <div style={{ zIndex: 1, textAlign: 'center' }}>
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                background: step >= 3 ? '#2196F3' : '#eee', color: step >= 3 ? 'white' : '#777',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', transition: 'all 0.3s'
              }}>
                <Lock size={20} />
              </div>
              <span style={{ fontSize: '0.8rem', color: step >= 3 ? '#2196F3' : '#999', fontWeight: 'bold' }}>Κωδικοί</span>
            </div>
          </div>

          {/* --- FORMS --- */}
          <form onSubmit={handleSubmit}>
            
            {/* ΒΗΜΑ 1: ΠΡΟΣΩΠΙΚΑ ΣΤΟΙΧΕΙΑ */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '10px', color: '#555' }}>Προσωπικά Στοιχεία</h3>
                
                <div style={{ display: 'flex', gap: '15px' }}>
                  <input name="firstName" placeholder="Όνομα *" required className="green-border-input" style={{ flex: 1 }} value={formData.firstName} onChange={handleChange} />
                  <input name="lastName" placeholder="Επώνυμο *" required className="green-border-input" style={{ flex: 1 }} value={formData.lastName} onChange={handleChange} />
                </div>
                
                <input name="afm" placeholder="ΑΦΜ *" required className="green-border-input" value={formData.afm} onChange={handleChange} />
                <input name="address" placeholder="Διεύθυνση Κατοικίας *" required className="green-border-input" value={formData.address} onChange={handleChange} />
                
                <div style={{ display: 'flex', gap: '15px' }}>
                  <input name="city" placeholder="Πόλη *" required className="green-border-input" style={{ flex: 2 }} value={formData.city} onChange={handleChange} />
                  <input name="zip" placeholder="Τ.Κ. *" required className="green-border-input" style={{ flex: 1 }} value={formData.zip} onChange={handleChange} />
                </div>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                  <button type="button" className="btn-primary" onClick={() => setStep(2)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    Επόμενο <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* ΒΗΜΑ 2: ΣΤΟΙΧΕΙΑ ΕΠΙΚΟΙΝΩΝΙΑΣ */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '10px', color: '#555' }}>Στοιχεία Επικοινωνίας</h3>
                
                <input name="mobilePhone" placeholder="Κινητό Τηλέφωνο *" required className="green-border-input" value={formData.mobilePhone} onChange={handleChange} />
                <input name="fixedPhone" placeholder="Σταθερό Τηλέφωνο (Προαιρετικό)" className="green-border-input" value={formData.fixedPhone} onChange={handleChange} />
                <input name="email" type="email" placeholder="Email *" required className="green-border-input" value={formData.email} onChange={handleChange} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(1)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ArrowLeft size={18} /> Πίσω
                  </button>
                  <button type="button" className="btn-primary" onClick={() => setStep(3)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Επόμενο <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* ΒΗΜΑ 3: ΣΤΟΙΧΕΙΑ ΣΥΝΔΕΣΗΣ */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', animation: 'fadeIn 0.5s' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '10px', color: '#555' }}>Ασφάλεια Λογαριασμού</h3>
                
                <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '8px', marginBottom: '10px', fontSize: '0.9rem', color: '#0d47a1' }}>
                  Ορίστε το όνομα χρήστη και τον κωδικό πρόσβασης που θα χρησιμοποιείτε για να συνδέεστε στην πλατφόρμα.
                </div>

                <input name="username" placeholder="Όνομα Χρήστη (Username) *" required className="green-border-input" value={formData.username} onChange={handleChange} />
                <input name="password" type="password" placeholder="Κωδικός Πρόσβασης (Password) *" required className="green-border-input" value={formData.password} onChange={handleChange} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(2)} style={{ padding: '12px 25px', borderRadius: '8px', background: '#e0e0e0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ArrowLeft size={18} /> Πίσω
                  </button>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 25px', borderRadius: '8px', background: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <Check size={18} /> Ολοκλήρωση Εγγραφής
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

export default RegisterOwnerPage;