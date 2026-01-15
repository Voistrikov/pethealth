import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { User, Phone, Lock, Check, ArrowRight, ArrowLeft } from 'lucide-react';

const RegisterOwnerPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  // --- BREADCRUMBS LOGIC ---
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Ιδιοκτήτη", url: null }
  ];

  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', afm: '', address: '', city: '', zip: '', 
    mobilePhone: '', fixedPhone: '', email: '', 
    username: '', password: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Δημιουργία αντικειμένου για τη νέα βάση
    const newUser = { 
      id: Date.now().toString(),
      role: 'owner',
      username: formData.username,
      password: formData.password,
      full_name: `${formData.firstName} ${formData.lastName}`, // Ενώνουμε Όνομα + Επώνυμο
      email: formData.email,
      afm: formData.afm,
      phone: formData.mobilePhone,
      address: formData.address,
      city: formData.city,
      zip: formData.zip,
      avatar: "", // Κενό avatar αρχικά
      owner_details: {
        pets: [] // Κενή λίστα ζώων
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

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>Εγγραφή Ιδιοκτήτη</h2>

          {/* Progress Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
             <div style={{ position: 'absolute', top: '20px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
             {[
               {s:1, i:<User size={20}/>, t:'Στοιχεία'}, 
               {s:2, i:<Phone size={20}/>, t:'Επικοινωνία'}, 
               {s:3, i:<Lock size={20}/>, t:'Κωδικοί'}
             ].map(item => (
                <div key={item.s} style={{ zIndex: 1, textAlign: 'center' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: step >= item.s ? '#2196F3' : '#eee', color: step >= item.s ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>{item.i}</div>
                  <span style={{ fontSize: '0.8rem', color: step >= item.s ? '#2196F3' : '#999', fontWeight: 'bold' }}>{item.t}</span>
                </div>
             ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* STEP 1: ΠΡΟΣΩΠΙΚΑ */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Προσωπικά Στοιχεία</h3>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <input name="firstName" placeholder="Όνομα *" required className="green-border-input" style={{ flex: 1 }} onChange={handleChange} />
                  <input name="lastName" placeholder="Επώνυμο *" required className="green-border-input" style={{ flex: 1 }} onChange={handleChange} />
                </div>
                <input name="afm" placeholder="ΑΦΜ *" required className="green-border-input" onChange={handleChange} />
                <input name="address" placeholder="Διεύθυνση *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', gap: '15px' }}>
                  <input name="city" placeholder="Πόλη *" required className="green-border-input" style={{ flex: 2 }} onChange={handleChange} />
                  <input name="zip" placeholder="Τ.Κ. *" required className="green-border-input" style={{ flex: 1 }} onChange={handleChange} />
                </div>
                <div style={{ textAlign: 'right', marginTop: '20px' }}>
                  <button type="button" className="btn-primary" onClick={() => setStep(2)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button>
                </div>
              </div>
            )}

            {/* STEP 2: ΕΠΙΚΟΙΝΩΝΙΑ */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Στοιχεία Επικοινωνίας</h3>
                <input name="mobilePhone" placeholder="Κινητό *" required className="green-border-input" onChange={handleChange} />
                <input name="fixedPhone" placeholder="Σταθερό" className="green-border-input" onChange={handleChange} />
                <input name="email" type="email" placeholder="Email *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(1)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
                  <button type="button" className="btn-primary" onClick={() => setStep(3)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button>
                </div>
              </div>
            )}

            {/* STEP 3: ΚΩΔΙΚΟΙ */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Ασφάλεια</h3>
                <input name="username" placeholder="Username *" required className="green-border-input" onChange={handleChange} />
                <input name="password" type="password" placeholder="Password *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <button type="button" onClick={() => setStep(2)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
                  <button type="submit" className="btn-primary" style={{ padding: '10px 20px', background:'#4CAF50', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', fontWeight:'bold' }}>Ολοκλήρωση <Check size={18}/></button>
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