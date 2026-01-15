import React, { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/OwnerNavbar'; // Υποθέτω ότι αυτό είναι το σωστό component
import Breadcrumb from '../../components/Breadcrumb';
import { Edit2, Save, Upload, Camera, Mail, Phone, MapPin, User } from 'lucide-react';
import '../../styles/SubPages.css'; // Βεβαιώσου ότι υπάρχει ή χρησιμοποίησε το App.css

const OwnerProfilePage = () => {
  // --- STATE ---
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  // State για τη φόρμα επεξεργασίας
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    afm: '',
    address: '',
    city: '',
    zip: '',
    mobilePhone: '',
    email: '',
    avatar: ''
  });

  // --- FETCH USER DATA ---
  useEffect(() => {
    // ΕΔΩ: Βάζουμε καρφωτό το ID 'u4' (Chill Guy) για το demo.
    // Κανονικά θα το έπαιρνες από το localStorage (localStorage.getItem('userId'))
    const userId = 'u4'; 

    fetch(`http://localhost:5000/users/${userId}`)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        
        // Σπάμε το full_name σε Όνομα και Επώνυμο για τη φόρμα
        const nameParts = data.full_name ? data.full_name.split(' ') : ['',''];
        
        setFormData({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '', // Τα υπόλοιπα πάνε στο επώνυμο
          afm: data.afm || '',
          address: data.address || '',
          city: data.city || '',
          zip: data.zip || '',
          mobilePhone: data.phone || '', // Στο json το έχεις ως phone
          email: data.email || '',
          avatar: data.avatar || ''
        });
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    // Ενώνουμε ξανά το όνομα
    const updatedUser = {
      ...user,
      full_name: `${formData.firstName} ${formData.lastName}`,
      afm: formData.afm,
      address: formData.address,
      city: formData.city,
      zip: formData.zip,
      phone: formData.mobilePhone,
      email: formData.email,
      avatar: formData.avatar
    };

    fetch(`http://localhost:5000/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    })
    .then(res => res.json())
    .then(savedData => {
      setUser(savedData);
      setIsEditing(false);
      alert("Οι αλλαγές αποθηκεύτηκαν!");
    })
    .catch(err => alert("Σφάλμα κατά την αποθήκευση"));
  };

  if (loading) return <div>Φόρτωση...</div>;

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "το Προφίλ μου", url: null }]} />
      
      <div className="main-content-layout" style={{display:'flex', minHeight:'80vh'}}>
        {/* SIDEBAR */}
        <div style={{width:'250px', flexShrink:0}}>
            <OwnerNavbar />
        </div>

        {/* MAIN PROFILE AREA */}
        <div style={{flex:1, padding:'40px', background:'#fdfdfd'}}>
            
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'30px'}}>
                <h1 style={{color:'#81d4fa', fontSize:'3rem', margin:0, fontWeight:'bold', opacity:0.6}}>το Προφίλ μου</h1>
                
                {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} style={{padding:'10px 20px', background:'#0288d1', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', display:'flex', alignItems:'center', gap:'8px', fontSize:'1rem'}}>
                        <Edit2 size={18}/> Επεξεργασία
                    </button>
                ) : (
                    <button onClick={handleSave} style={{padding:'10px 20px', background:'#0288d1', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', display:'flex', alignItems:'center', gap:'8px', fontSize:'1rem'}}>
                        <Save size={18}/> Αποθήκευση
                    </button>
                )}
            </div>

            <div style={{display:'flex', gap:'40px', flexWrap:'wrap'}}>
                
                {/* ΑΡΙΣΤΕΡΗ ΣΤΗΛΗ: ΦΩΤΟΓΡΑΦΙΑ */}
                <div style={{flex:'0 0 250px'}}>
                    <h3 style={{background:'#fff3e0', padding:'10px', borderRadius:'10px 10px 0 0', margin:0, color:'#795548', fontSize:'1rem'}}>Φωτογραφία</h3>
                    <div style={{position:'relative', width:'100%', height:'250px', background:'#fff', border:'1px solid #ffe0b2', borderRadius:'0 0 10px 10px', overflow:'hidden'}}>
                        <img 
                            src={isEditing ? formData.avatar : user.avatar || '/assets/default-avatar.png'} 
                            alt="Profile" 
                            style={{width:'100%', height:'100%', objectFit:'cover'}}
                            onError={(e) => e.target.src = 'https://via.placeholder.com/250'}
                        />
                        {isEditing && (
                            <label style={{position:'absolute', bottom:'10px', right:'10px', background:'rgba(0,0,0,0.6)', color:'white', padding:'8px', borderRadius:'50%', cursor:'pointer'}}>
                                <Camera size={20}/>
                                <input type="file" onChange={handleImageUpload} style={{display:'none'}} accept="image/*"/>
                            </label>
                        )}
                    </div>
                </div>

                {/* ΔΕΞΙΑ ΣΤΗΛΗ: ΣΤΟΙΧΕΙΑ */}
                <div style={{flex:1, maxWidth:'700px'}}>
                    
                    {/* ΠΡΟΣΩΠΙΚΑ ΣΤΟΙΧΕΙΑ */}
                    <div style={{marginBottom:'30px'}}>
                        <h3 style={{background:'#fff3e0', padding:'10px 15px', borderRadius:'20px', margin:'0 0 15px 0', color:'#795548', display:'inline-block'}}>Προσωπικά Στοιχεία</h3>
                        
                        <div style={styles.row}>
                            <label style={styles.label}>Όνομα</label>
                            {isEditing ? <input name="firstName" value={formData.firstName} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.firstName}</div>}
                        </div>
                        <div style={styles.row}>
                            <label style={styles.label}>Επώνυμο</label>
                            {isEditing ? <input name="lastName" value={formData.lastName} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.lastName}</div>}
                        </div>
                        {/* ΑΦΜ */}
                        <div style={styles.row}>
                        <label style={styles.label}>ΑΦΜ</label>
                        {/* Εδώ αφαιρέσαμε το input. Δείχνουμε πάντα την τιμή, με γκρι φόντο για να φαίνεται ανενεργό */}
                        <div style={{
                        ...styles.value, 
                        backgroundColor: isEditing ? '#e0e0e0' : '#fff3e0', // Γκρι όταν κάνεις edit, Μπεζ όταν βλέπεις
                        color: isEditing ? '#777' : '#333',
                        cursor: isEditing ? 'not-allowed' : 'default'
                        }}>
                        {formData.afm}
                        </div>
                        </div>
                        <div style={styles.row}>
                            <label style={styles.label}>Διεύθυνση Κατοικίας</label>
                            {isEditing ? <input name="address" value={formData.address} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.address}</div>}
                        </div>
                        <div style={styles.row}>
                            <label style={styles.label}>Πόλη / Περιοχή</label>
                            {isEditing ? <input name="city" value={formData.city} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.city}</div>}
                        </div>
                        <div style={styles.row}>
                            <label style={styles.label}>Τ.Κ.</label>
                            {isEditing ? <input name="zip" value={formData.zip} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.zip}</div>}
                        </div>
                    </div>

                    {/* ΣΤΟΙΧΕΙΑ ΕΠΙΚΟΙΝΩΝΙΑΣ */}
                    <div>
                        <h3 style={{background:'#fff3e0', padding:'10px 15px', borderRadius:'20px', margin:'0 0 15px 0', color:'#795548', display:'inline-block'}}>Στοιχεία Επικοινωνίας</h3>
                        
                        <div style={styles.row}>
                            <label style={styles.label}>Κινητό Τηλέφωνο</label>
                            {isEditing ? <input name="mobilePhone" value={formData.mobilePhone} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.mobilePhone}</div>}
                        </div>
                        <div style={styles.row}>
                            <label style={styles.label}>email</label>
                            {isEditing ? <input name="email" value={formData.email} onChange={handleChange} style={styles.input}/> : <div style={styles.value}>{formData.email}</div>}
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

// --- STYLES OBJECT (ΓΙΑ ΝΑ ΜΗΝ ΓΕΜΙΖΟΥΜΕ ΤΟ HTML) ---
const styles = {
    row: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: '10px',
        borderBottom: '1px solid #eee',
        paddingBottom: '8px'
    },
    label: {
        width: '180px',
        color: '#666',
        fontWeight: '500',
        fontSize: '0.95rem'
    },
    value: {
        flex: 1,
        background: '#fff3e0', // Το μπεζ φόντο του screenshot
        padding: '8px 12px',
        borderRadius: '4px',
        color: '#333',
        fontWeight: '500'
    },
    input: {
        flex: 1,
        padding: '8px 12px',
        borderRadius: '4px',
        border: '1px solid #ccc', // Το λευκό input με περίγραμμα
        outline: 'none',
        fontSize: '1rem'
    }
};

export default OwnerProfilePage;