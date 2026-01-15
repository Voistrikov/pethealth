import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { User, BookOpen, MapPin, Phone, Lock, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const RegisterVetPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  // --- BREADCRUMBS LOGIC ---
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Κτηνίατρου", url: null }
  ];

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', afm: '', 
    specialty: '', degree: '', experienceYears: '', description: '', 
    clinicName: '', clinicAddress: '', clinicCity: '', clinicZip: '',
    mobilePhone: '', fixedPhone: '', email: '',
    username: '', password: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Δημιουργία αντικειμένου VET για τη νέα βάση
    const newVet = { 
      id: Date.now().toString(),
      role: 'vet',
      username: formData.username,
      password: formData.password,
      full_name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      afm: formData.afm,
      phone: formData.mobilePhone,
      address: formData.clinicAddress, // Διεύθυνση Ιατρείου ως κύρια
      city: formData.clinicCity,
      zip: formData.clinicZip,
      avatar: "", 
      vet_details: {
        clinic_name: formData.clinicName,
        license_number: "GR-" + Date.now().toString().slice(-6), // Προσωρινή άδεια
        specialties: [formData.specialty],
        description: formData.description,
        experienceYears: formData.experienceYears,
        calendar_settings: {
          slot_duration: "00:30:00",
          start_time: "09:00",
          end_time: "17:00"
        }
      }
    };

    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVet)
    })
    .then(res => {
      if (res.ok) {
        alert('Η εγγραφή κτηνιάτρου ολοκληρώθηκε!');
        navigate('/login');
      } else {
        alert('Σφάλμα κατά την εγγραφή.');
      }
    })
    .catch(err => console.error(err));
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content" style={{ padding: '40px 20px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <h2 style={{ textAlign: 'center', color: '#00695c', marginBottom: '30px' }}>Εγγραφή Κτηνιάτρου</h2>

          {/* Steps Progress */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '18px', left: 0, right: 0, height: '2px', background: '#eee', zIndex: 0 }}></div>
            {[
                { n: 1, i: <User size={18} />, l: 'Στοιχεία' },
                { n: 2, i: <BookOpen size={18} />, l: 'Σπουδές' },
                { n: 3, i: <MapPin size={18} />, l: 'Ιατρείο' },
                { n: 4, i: <Phone size={18} />, l: 'Επαφή' },
                { n: 5, i: <Lock size={18} />, l: 'Κωδικοί' }
            ].map((s) => (
                <div key={s.n} style={{ zIndex: 1, textAlign: 'center', display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: step >= s.n ? '#2196F3' : '#eee', color: step >= s.n ? 'white' : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.i}</div>
                    <span style={{ fontSize: '0.75rem', marginTop: '5px', color: step >= s.n ? '#2196F3' : '#999', fontWeight: 'bold' }}>{s.l}</span>
                </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* STEP 1: ΠΡΟΣΩΠΙΚΑ */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Προσωπικά Στοιχεία</h3>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <input name="firstName" placeholder="Όνομα *" required className="green-border-input" style={{flex:1}} onChange={handleChange} />
                    <input name="lastName" placeholder="Επώνυμο *" required className="green-border-input" style={{flex:1}} onChange={handleChange} />
                </div>
                <input name="afm" placeholder="ΑΦΜ *" required className="green-border-input" onChange={handleChange} />
                <div style={{ textAlign: 'right', marginTop: '20px' }}><button type="button" className="btn-primary" onClick={() => setStep(2)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button></div>
              </div>
            )}

            {/* STEP 2: ΣΠΟΥΔΕΣ */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Σπουδές & Εμπειρία</h3>
                <input name="specialty" placeholder="Ειδικότητα *" required className="green-border-input" onChange={handleChange} />
                <input name="degree" placeholder="Πτυχίο *" required className="green-border-input" onChange={handleChange} />
                <input name="experienceYears" placeholder="Έτη Προϋπηρεσίας" className="green-border-input" onChange={handleChange} />
                <textarea name="description" placeholder="Σύντομο Βιογραφικό" className="green-border-input" rows="3" onChange={handleChange} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(1)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(3)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button>
                </div>
              </div>
            )}

            {/* STEP 3: ΙΑΤΡΕΙΟ */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Ιατρείο</h3>
                <input name="clinicName" placeholder="Όνομα Ιατρείου *" required className="green-border-input" onChange={handleChange} />
                <input name="clinicAddress" placeholder="Διεύθυνση *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', gap: '15px' }}>
                    <input name="clinicCity" placeholder="Πόλη *" required className="green-border-input" style={{flex:2}} onChange={handleChange} />
                    <input name="clinicZip" placeholder="Τ.Κ. *" required className="green-border-input" style={{flex:1}} onChange={handleChange} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(2)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(4)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button>
                </div>
              </div>
            )}

            {/* STEP 4: ΕΠΙΚΟΙΝΩΝΙΑ */}
            {step === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Επικοινωνία</h3>
                <input name="mobilePhone" placeholder="Κινητό *" required className="green-border-input" onChange={handleChange} />
                <input name="fixedPhone" placeholder="Σταθερό" className="green-border-input" onChange={handleChange} />
                <input name="email" type="email" placeholder="Email *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(3)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
                    <button type="button" className="btn-primary" onClick={() => setStep(5)} style={{ padding: '10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Επόμενο <ArrowRight size={18}/></button>
                </div>
              </div>
            )}

            {/* STEP 5: ΚΩΔΙΚΟΙ */}
            {step === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Σύνδεση</h3>
                <input name="username" placeholder="Username *" required className="green-border-input" onChange={handleChange} />
                <input name="password" type="password" placeholder="Password *" required className="green-border-input" onChange={handleChange} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="button" onClick={() => setStep(4)} style={{ padding: '10px 20px', background:'#eee', border:'none', borderRadius:'5px', cursor:'pointer' }}>Πίσω</button>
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

export default RegisterVetPage;