import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
// ΠΡΟΣΘΕΣΑ ΤΟ 'Check' ΣΤΑ IMPORTS
import { Search, MapPin, Phone, Plus, AlertTriangle, CheckCircle, Check, ArrowLeft, Upload, Calendar, User, Map as MapIcon, FileText } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { useAuth } from '../components/AuthContext';
import '../styles/MissingPetsPage.css';

// Fix Leaflet Icons
let DefaultIcon = L.icon({
    iconUrl: icon, shadowUrl: iconShadow,
    iconSize: [25, 41], iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- MAP PICKER COMPONENT ---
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

const MissingPetsPage = () => {
  const location = useLocation();
  // ΑΦΑΙΡΕΣΑ ΤΟ navigate ΓΙΑ ΝΑ ΜΗ ΒΓΑΖΕΙ WARNING
  const { user } = useAuth(); 

  // --- STATE ---
  const [pets, setPets] = useState([]); 
  const [filteredPets, setFilteredPets] = useState([]); 
  const [viewMode, setViewMode] = useState('missing'); 
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  const [selectedPet, setSelectedPet] = useState(null); 

  // Filters
  const [microchipSearch, setMicrochipSearch] = useState('');
  const [filters, setFilters] = useState({ name: '', location: '', species: '', age: '', gender: '' });

  // --- WIZARD STATE (ΓΙΑ ΝΕΑ ΑΓΓΕΛΙΑ) ---
  const [isReporting, setIsReporting] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', species: 'dog', breed: '', microchip: '', location: '', ownerPhone: '', image: '', status: '', 
    lat: null, lng: null, size: '', gender: '', color: '', age: '', hair: '', date: new Date().toISOString().split('T')[0]
  });

  // --- FOUND WIZARD STATE (ΔΗΛΩΣΗ ΕΥΡΕΣΗΣ) ---
  const [isFoundWizardOpen, setIsFoundWizardOpen] = useState(false);
  const [foundStep, setFoundStep] = useState(1);
  const [foundReportData, setFoundReportData] = useState({
      reporterFirstName: '', 
      reporterLastName: '',
      reporterPhone: '',
      reporterEmail: '',
      reporterAFM: '',
      foundLocation: '',
      foundLat: null,
      foundLng: null,
      comments: ''
  });

  // --- FETCH DATA ---
  useEffect(() => {
    fetch('http://localhost:5000/pets')
      .then(res => res.json())
      .then(data => {
        const processed = data.map(pet => ({
            ...pet,
            lat: pet.lat || 37.90 + (Math.random() * 0.2),
            lng: pet.lng || 23.70 + (Math.random() * 0.2)
        }));
        setPets(processed);
        setFilteredPets(processed);
      });

    if (location.state?.isReportMode && location.state?.petData) {
        setIsReporting(true);
        setStep(2); 
        setFormData(prev => ({ ...prev, ...location.state.petData }));
    }
  }, [location.state]);

  // --- Breadcrumb Reset Logic ---
  useEffect(() => {
      if (location.pathname === '/missing-pets' && !location.state) {
          setSelectedPet(null);
          setIsReporting(false);
          setIsFoundWizardOpen(false);
      }
  }, [location]);

  // --- AUTO-FILL USER DATA ---
  useEffect(() => {
      if (user && isFoundWizardOpen) {
          const fName = user.name || user.firstName || ''; 
          const lName = user.surname || user.lastName || '';
          
          setFoundReportData(prev => ({
              ...prev,
              reporterFirstName: fName,
              reporterLastName: lName,
              reporterPhone: user.phone || user.mobilePhone || '',
              reporterEmail: user.email || '',
              reporterAFM: user.afm || ''
          }));
      }
  }, [user, isFoundWizardOpen]);

  // --- HELPERS ---
  const displayedPets = filteredPets.filter(pet => pet.status === viewMode);
  const currentItems = displayedPets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(displayedPets.length / itemsPerPage);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => setFormData({ ...formData, image: reader.result });
        reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    const finalPet = { ...formData, lat: formData.lat || 37.98, lng: formData.lng || 23.72, id: Date.now().toString() };
    fetch('http://localhost:5000/pets', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalPet)
    }).then(res => res.json()).then(saved => {
        setPets([saved, ...pets]); setFilteredPets([saved, ...pets]); setViewMode(saved.status);
        setIsReporting(false); setStep(1); 
        setFormData({name: '', species: 'dog', breed: '', microchip: '', location: '', ownerPhone: '', image: '', status: '', lat: null, lng: null, size: '', gender: '', color: '', age: '', hair: '', date: ''});
        alert("Η αναφορά καταχωρήθηκε επιτυχώς!");
    });
  };

  const handleFoundSubmit = () => {
      const report = {
          id: Date.now().toString(),
          type: 'found_report',
          petId: selectedPet.id,
          petName: selectedPet.name,
          ownerPhone: selectedPet.ownerPhone,
          ...foundReportData,
          dateReported: new Date().toLocaleDateString('el-GR')
      };

      fetch('http://localhost:5000/sightings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(report)
      })
      .then(res => {
          if(res.ok) {
            alert(`Η δήλωση εύρεσης για το ζώο "${selectedPet.name}" καταχωρήθηκε επιτυχώς! Ο ιδιοκτήτης θα ειδοποιηθεί.`);
            setIsFoundWizardOpen(false);
            setFoundStep(1);
            setSelectedPet(null);
            setFoundReportData({ reporterFirstName: '', reporterLastName: '', reporterPhone: '', reporterEmail: '', reporterAFM: '', foundLocation: '', foundLat: null, foundLng: null, comments: '' });
          }
      })
      .catch(err => console.error(err));
  };

  // --- FILTER LOGIC ---
  const handleFilterSearch = () => {
    let results = pets;
    if (filters.name) results = results.filter(p => p.name && p.name.toLowerCase().includes(filters.name.toLowerCase()));
    if (filters.location) results = results.filter(p => p.location && p.location.toLowerCase().includes(filters.location.toLowerCase()));
    if (filters.species && filters.species !== '') results = results.filter(p => p.species === filters.species);
    
    if (filters.gender && filters.gender !== '') {
        const selected = filters.gender; 
        results = results.filter(p => {
            const g = (p.gender || '').toLowerCase();
            if (selected === 'Αρσενικό') return g === 'male' || g === 'αρσενικό';
            if (selected === 'Θηλυκό') return g === 'female' || g === 'θηλυκό';
            return false;
        });
    }

    if (filters.age) results = results.filter(p => p.age && p.age.includes(filters.age));
    
    setFilteredPets(results);
    setCurrentPage(1);
  };

  const isFoundStep1Valid = () => {
      return (foundReportData.reporterFirstName || '').trim() !== '' && 
             (foundReportData.reporterLastName || '').trim() !== '' &&
             (foundReportData.reporterPhone || '').trim() !== '' && 
             (foundReportData.reporterAFM || '').trim() !== '';
  };

  // --- BREADCRUMBS ---
  const getBreadcrumbs = () => {
      const crumbs = [{ name: "Αρχική", url: "/" }, { name: "Αγνοούμενα & Ευρεθέντα", url: "/missing-pets" }];
      
      if (isReporting) {
          crumbs.push({ name: "Νέα Αναφορά", url: null });
      } else if (selectedPet) {
          crumbs.push({ name: selectedPet.name, url: null });
          if (isFoundWizardOpen) {
              crumbs.push({ name: "Δήλωση Εύρεσης", url: null });
          }
      }
      return crumbs;
  };

  // --- RENDER ---
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={getBreadcrumbs()} />

      <main className="main-content missing-pets-content">
        
        {/* === 1. REPORT WIZARD (ΓΕΝΙΚΟΣ) === */}
        {isReporting && (
             <div className="wizard-container" style={{maxWidth:'800px', margin:'0 auto', background:'white', padding:'40px', borderRadius:'15px'}}>
             <div className="wizard-progress" style={{display:'flex', justifyContent:'space-between', marginBottom:'30px', position:'relative'}}>
                 {[1, 2, 3, 4].map(num => ( <div key={num} style={{zIndex:2, display:'flex', flexDirection:'column', alignItems:'center'}}><div style={{width:'35px', height:'35px', borderRadius:'50%', background: step>=num?'#2196F3':'#e0e0e0', color:step>=num?'white':'#777', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{num}</div></div> ))}
                 <div style={{position:'absolute', top:'17px', left:0, right:0, height:'2px', background:'#e0e0e0', zIndex:1}}><div style={{width:`${((step-1)/3)*100}%`, height:'100%', background:'#2196F3', transition:'all 0.3s'}}></div></div>
             </div>
             <h2 style={{textAlign:'center', marginBottom:'20px'}}>Βήμα {step} από 4</h2>
             
             {/* ΧΡΩΜΑΤΑ: Χάθηκαν (Κόκκινο), Βρέθηκαν (Πορτοκαλί) */}
             {step === 1 && (<div style={{display:'flex', gap:'20px'}}><div onClick={()=>setFormData({...formData, status:'missing'})} style={{flex:1, padding:'40px', background:formData.status==='missing'?'#ffebee':'#fff', border:formData.status==='missing'?'2px solid #d32f2f':'2px solid #ddd', borderRadius:'10px', textAlign:'center', cursor:'pointer'}}><AlertTriangle size={40} color="#d32f2f"/><h3 style={{color:'#d32f2f'}}>Έχασα Ζώο</h3></div><div onClick={()=>setFormData({...formData, status:'found'})} style={{flex:1, padding:'40px', background:formData.status==='found'?'#FFF3E0':'#fff', border:formData.status==='found'?'2px solid #FF9800':'2px solid #ddd', borderRadius:'10px', textAlign:'center', cursor:'pointer'}}><CheckCircle size={40} color="#FF9800"/><h3 style={{color:'#FF9800'}}>Βρήκα Ζώο</h3></div></div>)}
             
             {step === 2 && (<div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px'}}><div style={{gridColumn:'1/-1'}}><label style={{fontWeight:'bold'}}>Όνομα</label><input className="green-border-input" style={{width:'100%'}} value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})}/></div><div><label style={{fontWeight:'bold'}}>Είδος</label><select className="green-border-input" style={{width:'100%'}} value={formData.species} onChange={e=>setFormData({...formData, species:e.target.value})}><option value="dog">Σκύλος</option><option value="cat">Γάτα</option><option value="other">Άλλο</option></select></div><div><label style={{fontWeight:'bold'}}>Ράτσα</label><input className="green-border-input" style={{width:'100%'}} value={formData.breed} onChange={e=>setFormData({...formData, breed:e.target.value})}/></div><div><label style={{fontWeight:'bold'}}>Ηλικία</label><input className="green-border-input" style={{width:'100%'}} placeholder="π.χ. 2 ετών" value={formData.age} onChange={e=>setFormData({...formData, age:e.target.value})}/></div><div><label style={{fontWeight:'bold'}}>Φύλο</label><select className="green-border-input" style={{width:'100%'}} value={formData.gender} onChange={e=>setFormData({...formData, gender:e.target.value})}><option value="">Επιλογή</option><option>Αρσενικό</option><option>Θηλυκό</option></select></div><div><label style={{fontWeight:'bold'}}>Χρώμα</label><input className="green-border-input" style={{width:'100%'}} placeholder="π.χ. Μαύρο" value={formData.color} onChange={e=>setFormData({...formData, color:e.target.value})}/></div><div><label style={{fontWeight:'bold'}}>Μέγεθος</label><select className="green-border-input" style={{width:'100%'}} value={formData.size} onChange={e=>setFormData({...formData, size:e.target.value})}><option value="">Επιλογή</option><option>Μικρό (&lt;10kg)</option><option>Μεσαίο (10-25kg)</option><option>Μεγάλο (&gt;25kg)</option></select></div><div><label style={{fontWeight:'bold'}}>Τρίχωμα</label><input className="green-border-input" style={{width:'100%'}} placeholder="π.χ. Κοντό" value={formData.hair} onChange={e=>setFormData({...formData, hair:e.target.value})}/></div><div><label style={{fontWeight:'bold'}}>Ημερομηνία</label><input className="green-border-input" style={{width:'100%'}} type="date" value={formData.date} onChange={e=>setFormData({...formData, date:e.target.value})}/></div><div style={{gridColumn:'1/-1', border:'2px dashed #ccc', padding:'20px', textAlign:'center', borderRadius:'8px'}}><label style={{cursor:'pointer', display:'block'}}><Upload size={30} style={{marginBottom:'10px'}}/><div>Ανεβάστε Φωτογραφία</div><input type="file" onChange={handleImageUpload} style={{display:'none'}}/></label>{formData.image && <p style={{color:'green', marginTop:'5px'}}>Η εικόνα φορτώθηκε!</p>}</div></div>)}
             {step === 3 && (<div><div style={{height:'300px', marginBottom:'20px', border:'1px solid #ddd', borderRadius:'8px', overflow:'hidden'}}><MapContainer center={[37.98, 23.72]} zoom={10} style={{height:'100%'}}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><LocationPicker onLocationSelect={(lat, lng, loc) => setFormData({...formData, lat, lng, location: loc})} initialPos={{lat: formData.lat, lng: formData.lng}} /></MapContainer></div><input className="green-border-input" style={{width:'100%'}} placeholder="Διεύθυνση (επιλέξτε στο χάρτη)" value={formData.location} onChange={e=>setFormData({...formData, location:e.target.value})}/><div style={{display:'flex', gap:'20px', marginTop:'15px'}}><input className="green-border-input" style={{flex:1}} placeholder="Microchip" value={formData.microchip} onChange={e=>setFormData({...formData, microchip:e.target.value})}/></div></div>)}
             {step === 4 && (<div style={{background:'#f9f9f9', padding:'20px', borderRadius:'8px'}}><h3>Επιβεβαίωση Στοιχείων</h3><p><strong>Όνομα:</strong> {formData.name}</p><p><strong>Κατάσταση:</strong> {formData.status==='missing'?'Χάθηκε':'Βρέθηκε'}</p><p><strong>Περιοχή:</strong> {formData.location}</p>{formData.image && <img src={formData.image} alt="preview" style={{width:'150px', borderRadius:'8px', marginTop:'10px'}}/>}</div>)}
             <div style={{display:'flex', justifyContent:'space-between', marginTop:'30px'}}>{step > 1 && <button onClick={()=>setStep(step-1)} style={{padding:'10px 20px', borderRadius:'5px', border:'none', cursor:'pointer'}}>Πίσω</button>}{step === 1 && <button onClick={()=>setIsReporting(false)} style={{padding:'10px 20px', borderRadius:'5px', border:'none', cursor:'pointer'}}>Ακύρωση</button>}{step < 4 ? <button onClick={()=>setStep(step+1)} disabled={step===1 && !formData.status} style={{padding:'10px 20px', borderRadius:'5px', border:'none', background: step===1 && !formData.status ? '#ccc':'#2196F3', color:'white', cursor:'pointer'}}>Επόμενο</button> : <button onClick={handleSubmit} style={{padding:'10px 20px', borderRadius:'5px', border:'none', background:'#4CAF50', color:'white', cursor:'pointer'}}>Ολοκλήρωση</button>}</div>
             </div>
        )}

        {/* === 2. FOUND WIZARD (ΠΟΡΤΟΚΑΛΙ ΘΕΜΑ) === */}
        {selectedPet && isFoundWizardOpen && (
            <div className="wizard-container" style={{maxWidth:'800px', margin:'0 auto', background:'white', padding:'40px', borderRadius:'15px'}}>
                
                {/* Progress Bar (ORANGE) */}
                <div className="wizard-progress" style={{display:'flex', justifyContent:'space-between', marginBottom:'30px', position:'relative'}}>
                    {[
                        {num:1, icon:<User size={18}/>, label:'Προσωπικά'}, 
                        {num:2, icon:<FileText size={18}/>, label:'Στοιχεία Ζώου'}, 
                        {num:3, icon:<MapIcon size={18}/>, label:'Τοποθεσία'}, 
                        {num:4, icon:<Check size={18}/>, label:'Υποβολή'}
                    ].map(s => ( 
                        <div key={s.num} style={{zIndex:2, display:'flex', flexDirection:'column', alignItems:'center'}}>
                            <div style={{width:'35px', height:'35px', borderRadius:'50%', background: foundStep>=s.num?'#FF9800':'#e0e0e0', color:foundStep>=s.num?'white':'#777', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{s.icon}</div>
                            <span style={{fontSize:'0.75rem', marginTop:'5px', color:foundStep>=s.num?'#FF9800':'#999'}}>{s.label}</span>
                        </div> 
                    ))}
                    <div style={{position:'absolute', top:'17px', left:0, right:0, height:'2px', background:'#e0e0e0', zIndex:1}}><div style={{width:`${((foundStep-1)/3)*100}%`, height:'100%', background:'#FF9800', transition:'all 0.3s'}}></div></div>
                </div>

                <h2 style={{textAlign:'center', marginBottom:'20px', color:'#F57C00'}}>Αναφορά Εύρεσης</h2>

                {/* Step 1 */}
                {foundStep === 1 && (
                    <div style={{animation:'fadeIn 0.5s'}}>
                        <h3 style={{borderBottom:'2px solid #FFF3E0', paddingBottom:'10px'}}>1. Στοιχεία Ευρέτη</h3>
                        <p style={{fontSize:'0.9rem', color:'#666', marginBottom:'20px'}}>Τα στοιχεία σας συμπληρώνονται αυτόματα αν είστε συνδεδεμένος. Παρακαλώ συμπληρώστε τα κενά πεδία.</p>
                        <div style={{display:'grid', gap:'15px', gridTemplateColumns: '1fr 1fr'}}>
                            <div><label style={{fontWeight:'bold'}}>Όνομα *</label><input className="green-border-input" style={{width:'100%'}} value={foundReportData.reporterFirstName} onChange={e=>setFoundReportData({...foundReportData, reporterFirstName:e.target.value})}/></div>
                            <div><label style={{fontWeight:'bold'}}>Επώνυμο *</label><input className="green-border-input" style={{width:'100%'}} value={foundReportData.reporterLastName} onChange={e=>setFoundReportData({...foundReportData, reporterLastName:e.target.value})}/></div>
                            <div style={{gridColumn: '1 / -1'}}><label style={{fontWeight:'bold'}}>Τηλέφωνο *</label><input className="green-border-input" style={{width:'100%'}} value={foundReportData.reporterPhone} onChange={e=>setFoundReportData({...foundReportData, reporterPhone:e.target.value})}/></div>
                            <div style={{gridColumn: '1 / -1'}}><label style={{fontWeight:'bold'}}>ΑΦΜ *</label><input className="green-border-input" style={{width:'100%'}} value={foundReportData.reporterAFM} onChange={e=>setFoundReportData({...foundReportData, reporterAFM:e.target.value})}/></div>
                            <div style={{gridColumn: '1 / -1'}}><label style={{fontWeight:'bold'}}>Email (Προαιρετικό)</label><input className="green-border-input" style={{width:'100%'}} value={foundReportData.reporterEmail} onChange={e=>setFoundReportData({...foundReportData, reporterEmail:e.target.value})}/></div>
                        </div>
                    </div>
                )}

                {/* Step 2 */}
                {foundStep === 2 && (
                    <div style={{animation:'fadeIn 0.5s'}}>
                        <h3 style={{borderBottom:'2px solid #FFF3E0', paddingBottom:'10px'}}>2. Επιβεβαίωση Ζώου</h3>
                        <div style={{background:'#f9f9f9', padding:'20px', borderRadius:'10px', display:'flex', gap:'20px', flexWrap:'wrap', boxShadow:'0 2px 5px rgba(0,0,0,0.05)'}}>
                            <img src={selectedPet.image || 'placeholder.jpg'} alt={selectedPet.name} style={{width:'150px', height:'150px', objectFit:'cover', borderRadius:'10px'}} onError={e=>e.target.style.display='none'}/>
                            <div style={{flex:1, minWidth:'200px', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(140px, 1fr))', gap:'10px', fontSize:'0.95rem'}}>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Όνομα:</span> <br/>{selectedPet.name}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Είδος:</span> <br/>{selectedPet.species === 'dog' ? 'Σκύλος' : selectedPet.species === 'cat' ? 'Γάτα' : selectedPet.species}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Ράτσα:</span> <br/>{selectedPet.breed || '-'}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Φύλο:</span> <br/>{selectedPet.gender || '-'}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Χρώμα:</span> <br/>{selectedPet.color || '-'}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Μέγεθος:</span> <br/>{selectedPet.size || '-'}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Τρίχωμα:</span> <br/>{selectedPet.hair || '-'}</div>
                                <div><span style={{fontWeight:'bold', color:'#555'}}>Microchip:</span> <br/>{selectedPet.microchip || '-'}</div>
                                <div style={{gridColumn:'1/-1'}}><span style={{fontWeight:'bold', color:'#555'}}>Περιοχή Απώλειας:</span> <br/>{selectedPet.location || '-'}</div>
                                <div style={{gridColumn:'1/-1'}}><span style={{fontWeight:'bold', color:'#555'}}>Ημερομηνία Απώλειας:</span> <br/>{selectedPet.date || '-'}</div>
                            </div>
                        </div>
                        <div style={{marginTop:'20px'}}>
                            <label style={{fontWeight:'bold'}}>Σχόλια / Κατάσταση Ζώου</label>
                            <textarea className="green-border-input" rows="3" style={{width:'100%'}} placeholder="Π.χ. Το βρήκα φοβισμένο αλλά υγιές..." value={foundReportData.comments} onChange={e=>setFoundReportData({...foundReportData, comments:e.target.value})}/>
                        </div>
                    </div>
                )}

                {/* Step 3 */}
                {foundStep === 3 && (
                    <div style={{animation:'fadeIn 0.5s'}}>
                        <h3 style={{borderBottom:'2px solid #FFF3E0', paddingBottom:'10px'}}>3. Τοποθεσία Εύρεσης</h3>
                        <p style={{fontSize:'0.9rem', color:'#666', marginBottom:'10px'}}>Κάντε κλικ στο χάρτη στο σημείο που βρέθηκε το ζώο.</p>
                        <div style={{height:'300px', marginBottom:'20px', border:'1px solid #ddd', borderRadius:'8px', overflow:'hidden'}}>
                            <MapContainer center={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]} zoom={12} style={{height:'100%'}}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                                <LocationPicker 
                                    onLocationSelect={(lat, lng, loc) => setFoundReportData({...foundReportData, foundLat: lat, foundLng: lng, foundLocation: loc})} 
                                    initialPos={{lat: foundReportData.foundLat, lng: foundReportData.foundLng}} 
                                />
                            </MapContainer>
                        </div>
                        <input className="green-border-input" style={{width:'100%'}} value={foundReportData.foundLocation} readOnly placeholder="Η διεύθυνση θα εμφανιστεί εδώ..."/>
                    </div>
                )}

                {/* Step 4 */}
                {foundStep === 4 && (
                    <div style={{animation:'fadeIn 0.5s'}}>
                        <h3 style={{borderBottom:'2px solid #FFF3E0', paddingBottom:'10px'}}>4. Επισκόπηση & Υποβολή</h3>
                        <div style={{background:'#FFF3E0', padding:'20px', borderRadius:'10px', marginTop:'20px'}}>
                            <p><strong>Δηλώνετε ότι βρέθηκε το ζώο:</strong> {selectedPet.name}</p>
                            <p><strong>Από τον/την:</strong> {foundReportData.reporterFirstName} {foundReportData.reporterLastName}</p>
                            <p><strong>Τηλέφωνο:</strong> {foundReportData.reporterPhone}</p>
                            <p><strong>ΑΦΜ:</strong> {foundReportData.reporterAFM}</p>
                            <p><strong>Τοποθεσία:</strong> {foundReportData.foundLocation}</p>
                            <p><strong>Σχόλια:</strong> {foundReportData.comments || '-'}</p>
                        </div>
                        <p style={{marginTop:'15px', fontSize:'0.9rem', color:'#555'}}>Πατώντας "Ολοκλήρωση", θα ειδοποιηθεί ο ιδιοκτήτης του ζώου και η πλατφόρμα PetHealth.</p>
                    </div>
                )}

                {/* Buttons (Orange Theme) */}
                <div style={{display:'flex', justifyContent:'space-between', marginTop:'30px'}}>
                    {foundStep > 1 && <button onClick={()=>setFoundStep(foundStep-1)} style={{padding:'10px 20px', borderRadius:'5px', border:'none', cursor:'pointer', background:'#eee'}}>Πίσω</button>}
                    {foundStep === 1 && <button onClick={()=>setIsFoundWizardOpen(false)} style={{padding:'10px 20px', borderRadius:'5px', border:'none', cursor:'pointer', background:'#f44336', color:'white'}}>Ακύρωση</button>}
                    
                    {foundStep < 4 ? 
                        <button 
                            onClick={()=>setFoundStep(foundStep+1)} 
                            disabled={foundStep === 1 && !isFoundStep1Valid()} 
                            style={{
                                padding:'10px 20px', 
                                borderRadius:'5px', 
                                border:'none', 
                                background: (foundStep === 1 && !isFoundStep1Valid()) ? '#ccc' : '#FF9800', 
                                color:'white', 
                                cursor: (foundStep === 1 && !isFoundStep1Valid()) ? 'not-allowed' : 'pointer'
                            }}>
                            Επόμενο
                        </button> 
                        : 
                        <button onClick={handleFoundSubmit} style={{padding:'10px 20px', borderRadius:'5px', border:'none', background:'#F57C00', color:'white', cursor:'pointer', fontWeight:'bold'}}>Ολοκλήρωση</button>
                    }
                </div>
            </div>
        )}

        {/* === 3. LIST VIEW & DETAILS === */}
        {!isReporting && !isFoundWizardOpen && (
            <>
                {!selectedPet && (
                    <>
                        <div className="action-bar-container" style={{display:'flex', justifyContent:'space-between', padding:'15px', background:'white', borderRadius:'12px', marginBottom:'20px'}}>
                            <div style={{display:'flex', gap:'10px'}}>
                                <button onClick={() => { setViewMode('missing'); setCurrentPage(1); }} style={{padding:'10px 20px', borderRadius:'30px', border:'none', background: viewMode==='missing'?'#d32f2f':'#eee', color: viewMode==='missing'?'white':'#555', cursor:'pointer', fontWeight:'bold', display:'flex', gap:'5px', alignItems:'center'}}><AlertTriangle size={18}/> Χάθηκαν</button>
                                
                                {/* ΠΟΡΤΟΚΑΛΙ ΚΟΥΜΠΙ FOUND */}
                                <button onClick={() => { setViewMode('found'); setCurrentPage(1); }} style={{padding:'10px 20px', borderRadius:'30px', border:'none', background: viewMode==='found'?'#FF9800':'#eee', color: viewMode==='found'?'white':'#555', cursor:'pointer', fontWeight:'bold', display:'flex', gap:'5px', alignItems:'center'}}><CheckCircle size={18}/> Ευρέθηκαν (Αναζητούν Ιδιοκτήτη)</button>
                            </div>
                            <button onClick={() => setIsReporting(true)} style={{padding:'10px 20px', background:'#2196F3', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', display:'flex', alignItems:'center', gap:'5px', fontWeight:'bold'}}><Plus size={18}/> Νέα Αναφορά</button>
                        </div>

                        <div className="search-section-wrapper">
                            <div className="search-box microchip-box">
                                <h3>Αναζήτηση Microchip</h3>
                                <div className="input-group">
                                    <input className="green-border-input" placeholder="Αριθμός..." value={microchipSearch} onChange={e=>setMicrochipSearch(e.target.value)}/>
                                    <button className="search-btn blue-btn" onClick={() => {setFilteredPets(pets.filter(p=>p.microchip.includes(microchipSearch))); setCurrentPage(1);}}><Search size={16}/></button>
                                </div>
                            </div>
                            <div className="search-box filters-box">
                                <div className="filters-grid">
                                    <input className="green-border-input" placeholder="Όνομα" onChange={e=>setFilters({...filters, name: e.target.value})} />
                                    <input className="green-border-input" placeholder="Περιοχή" onChange={e=>setFilters({...filters, location: e.target.value})} />
                                    <select className="green-border-input" onChange={e=>setFilters({...filters, species: e.target.value})}><option value="">Όλα τα είδη</option><option value="dog">Σκύλος</option><option value="cat">Γάτα</option><option value="other">Άλλο</option></select>
                                    
                                    <select className="green-border-input" onChange={e=>setFilters({...filters, gender: e.target.value})}>
                                        <option value="">Φύλο</option>
                                        <option value="Αρσενικό">Αρσενικό</option>
                                        <option value="Θηλυκό">Θηλυκό</option>
                                    </select>
                                    
                                    <input className="green-border-input" placeholder="Ηλικία (π.χ. 2)" onChange={e=>setFilters({...filters, age: e.target.value})} />
                                </div>
                                <button className="search-btn blue-btn" style={{marginTop:'15px', width:'100%', justifyContent:'center', fontSize:'1rem', padding:'10px'}} onClick={handleFilterSearch}><Search size={18} style={{marginRight:'8px'}}/> Αναζήτηση</button>
                            </div>
                        </div>

                        <div className="results-container">
                            <div className="pets-list-area">
                                <div className="pets-grid-cards">
                                    {currentItems.map(pet => (
                                        <div key={pet.id} className="pet-card-item" onClick={() => setSelectedPet(pet)} style={{cursor:'pointer', borderTop: pet.status==='found'?'4px solid #FF9800':'4px solid #d32f2f'}}>
                                            <div className="pet-img-wrapper" style={{position:'relative'}}>
                                                {pet.image ? <img src={pet.image} alt={pet.name} onError={e=>e.target.style.display='none'}/> : <div className={`placeholder-img ${pet.species}`}><div className="silhouette"></div></div>}
                                                
                                                {/* ΠΟΡΤΟΚΑΛΙ ΤΑΜΠΕΛΑΚΙ */}
                                                <div style={{position:'absolute', top:'10px', right:'10px', background: pet.status === 'found' ? '#FF9800' : '#d32f2f', color:'white', padding:'4px 8px', borderRadius:'4px', fontWeight:'bold', fontSize:'0.7rem'}}>
                                                    {pet.status === 'found' ? 'ΒΡΕΘΗΚΕ' : 'ΧΑΘΗΚΕ'}
                                                </div>
                                            </div>
                                            <div className="pet-details">
                                                <h4>{pet.name}</h4>
                                                <div style={{fontSize:'0.9rem', color:'#666'}}><MapPin size={14}/> {pet.location}</div>
                                                <div style={{fontSize:'0.9rem', color:'#666'}}><Calendar size={14}/> {pet.date || '-'}</div>
                                                <button style={{marginTop:'10px', padding:'5px 10px', background: pet.status==='found'?'#FF9800':'#d32f2f', color:'white', border:'none', borderRadius:'4px', cursor:'pointer', width:'100%'}}>Προβολή Προφίλ</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {totalPages > 1 && <div className="pagination">{Array.from({length:totalPages},(_,i)=><span key={i+1} onClick={()=>setCurrentPage(i+1)} className={`page-number ${currentPage===i+1?'active':''}`}>{i+1}</span>)}</div>}
                            </div>
                            <div className="map-sidebar">
                                <div className="map-container" style={{height:'600px', borderRadius:'12px', border: viewMode==='missing'?'2px solid #d32f2f':'2px solid #FF9800'}}>
                                    <MapContainer center={[37.98, 23.72]} zoom={9} style={{height:'100%', width:'100%'}}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                                        {currentItems.map(pet => (
                                            <Marker key={pet.id} position={[pet.lat, pet.lng]}>
                                                <Popup>
                                                    <div style={{textAlign:'center'}}>
                                                        <strong>{pet.name}</strong><br/>{pet.location}<br/>
                                                        <button style={{marginTop:'5px', background:'#2196F3', color:'white', border:'none', borderRadius:'4px', padding:'4px 8px', cursor:'pointer', fontSize:'0.8rem'}} onClick={() => setSelectedPet(pet)}>Προβολή Προφίλ</button>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        ))}
                                    </MapContainer>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {selectedPet && (
                     <div className="pet-detail-view" style={{maxWidth:'1000px', margin:'0 auto', padding:'20px'}}>
                     <button onClick={() => setSelectedPet(null)} style={{background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:'5px', marginBottom:'20px', color:'#666', fontSize:'1rem'}}>
                         <ArrowLeft size={20}/> Επιστροφή στη λίστα
                     </button>
     
                     <div style={{display:'flex', gap:'30px', flexWrap:'wrap'}}>
                         <div style={{flex:'1', minWidth:'300px', background:'#fff', padding:'20px', borderRadius:'12px', boxShadow:'0 4px 15px rgba(0,0,0,0.1)'}}>
                             <div style={{position:'relative'}}>
                                 <img src={selectedPet.image || 'placeholder.jpg'} alt={selectedPet.name} 
                                     style={{width:'100%', height:'350px', objectFit:'cover', borderRadius:'8px', marginBottom:'15px'}} 
                                     onError={e=>e.target.style.display='none'}
                                 />
                                  {/* ΠΟΡΤΟΚΑΛΙ ΤΑΜΠΕΛΑΚΙ */}
                                  <div style={{position:'absolute', top:'10px', right:'10px', background: selectedPet.status === 'found' ? '#FF9800' : '#d32f2f', color:'white', padding:'5px 12px', borderRadius:'20px', fontWeight:'bold', boxShadow:'0 2px 5px rgba(0,0,0,0.2)'}}>
                                         {selectedPet.status === 'found' ? 'ΒΡΕΘΗΚΕ (ΑΝΑΖΗΤΕΙΤΑΙ ΙΔΙΟΚΤΗΤΗΣ)' : 'ΧΑΘΗΚΕ'}
                                     </div>
                             </div>
                             <h2 style={{fontSize:'2rem', marginBottom:'5px', color:'#333'}}>{selectedPet.name}</h2>
                             <div style={{borderTop:'1px solid #eee', paddingTop:'15px'}}>
                                 <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px', color:'#555'}}>
                                     <MapPin size={20} color="#2196F3"/> <span style={{fontWeight:'500'}}>{selectedPet.location}</span>
                                 </div>
                             </div>
                         </div>
     
                         <div style={{flex:'1.5', minWidth:'300px', background:'#fff', padding:'30px', borderRadius:'12px', boxShadow:'0 4px 15px rgba(0,0,0,0.1)'}}>
                             <h3 style={{marginBottom:'20px', color:'#333', borderBottom:'2px solid #f0f0f0', paddingBottom:'10px'}}>Λεπτομέρειες</h3>
                             <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'25px'}}>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Microchip</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.microchip || '-'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Είδος</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.species === 'dog' ? 'Σκύλος' : selectedPet.species === 'cat' ? 'Γάτα' : 'Άλλο'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Ηλικία</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.age || '-'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Φύλο</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.gender || '-'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Μέγεθος</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.size || '-'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Χρώμα</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.color || '-'}</div></div>
                                 <div><label style={{fontSize:'0.85rem', color:'#888'}}>Τρίχωμα</label><div style={{fontWeight:'600', fontSize:'1.1rem'}}>{selectedPet.hair || '-'}</div></div>
                             </div>
                             
                             {/* ΚΟΥΜΠΙΑ ΕΝΕΡΓΕΙΑΣ - ΔΙΑΧΩΡΙΣΜΟΣ */}
                             
                             {/* ΠΕΡΙΠΤΩΣΗ 1: ΧΑΘΗΚΕ (MISSING) -> ΜΟΝΟ WIZARD */}
                             {selectedPet.status === 'missing' && (
                                 <button 
                                     style={{marginTop:'30px', background:'#FF9800', color:'white', border:'none', padding:'15px 30px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', width:'100%', fontSize:'1.1rem', boxShadow:'0 4px 10px rgba(255, 152, 0, 0.3)', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px'}} 
                                     onClick={() => setIsFoundWizardOpen(true)}
                                 >
                                     <CheckCircle size={24}/> Δήλωση Εύρεσης
                                 </button>
                             )}

                             {/* ΠΕΡΙΠΤΩΣΗ 2: ΒΡΕΘΗΚΕ (FOUND) -> ΜΟΝΟ ΤΗΛΕΦΩΝΟ */}
                             {selectedPet.status === 'found' && (
                                 <a href={`tel:${selectedPet.ownerPhone}`} style={{textDecoration:'none', marginTop:'30px', display:'block'}}>
                                     <button style={{width:'100%', background:'#2196F3', color:'white', border:'none', padding:'15px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', fontSize:'1.1rem', boxShadow:'0 4px 10px rgba(33, 150, 243, 0.3)', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px'}}>
                                         <Phone size={24}/> Καλέστε τον Ευρέτη: {selectedPet.ownerPhone}
                                     </button>
                                 </a>
                             )}

                         </div>
                     </div>
     
                     <div style={{marginTop:'30px', height:'400px', borderRadius:'12px', overflow:'hidden', border:'2px solid #ddd', boxShadow:'0 4px 15px rgba(0,0,0,0.1)'}}>
                         <MapContainer center={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]} zoom={13} style={{height:'100%', width:'100%'}}>
                             <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                             <Marker position={[selectedPet.lat || 37.98, selectedPet.lng || 23.72]}><Popup>{selectedPet.name} - {selectedPet.location}</Popup></Marker>
                         </MapContainer>
                     </div>
                 </div>
                )}
            </>
        )}

      </main>
      <Footer />
    </div>
  );
};

export default MissingPetsPage;