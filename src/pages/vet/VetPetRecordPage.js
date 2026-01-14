import React, { useState, useEffect } from 'react';
import { Search, Printer, Dog, User, Syringe, Activity, Stethoscope } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/VetNavbar';
import { SectionHeader, InfoCard, MedicalTable } from '../../components/VetMedicalComponents'; 

// Import τα data
import usersData from '../../data/users.json'; 

// Αν χρησιμοποιείς Context, κάντο import. Αν όχι, θα χρησιμοποιήσουμε απευθείας το JSON.
// import { useVetPatient } from '../../components/VetPatientContext';

const VetPetRecordPage = () => {
  // const { selectedPet, searchResult } = useVetPatient(); // Αν χρησιμοποιείς Context

  // --- LOCAL STATE ---
  const [petData, setPetData] = useState({});
  const [ownerData, setOwnerData] = useState({});
  const [medicalHistory, setMedicalHistory] = useState({
      vaccines: [],
      surgeries: [],
      exams: []
  });

  // --- Φόρτωση Δεδομένων (Προσομοίωση) ---
  useEffect(() => {
    // ΕΔΩ ΒΡΙΣΚΟΥΜΕ ΤΟΝ ΧΡΗΣΤΗ "Κωνσταντίνος" ΑΠΟ ΤΟ JSON ΓΙΑ ΤΟ DEMO
    const foundOwner = usersData.users.find(u => u.afm === "345554241");
    
    if (foundOwner) {
        const pet = foundOwner.owner_details.pets[0]; // Παίρνουμε τον Κάλτσα

        // 1. Προετοιμασία δεδομένων Ιδιοκτήτη για την InfoCard
        setOwnerData({
            afm: foundOwner.afm,
            name: foundOwner.full_name.split(" ")[0], // Χωρίζουμε όνομα/επώνυμο αν χρειάζεται
            surname: foundOwner.full_name.split(" ")[1] || '',
            address: foundOwner.address,
            city: foundOwner.city || '',
            zip: foundOwner.zip || '',
            phone: foundOwner.phone,
            email: foundOwner.email
        });

        // 2. Προετοιμασία δεδομένων Κατοικιδίου
        setPetData({
            microchip: pet.microchip,
            kind: pet.species,
            name: pet.name,
            gender: pet.gender,
            breed: pet.breed,
            color: pet.color,
            coat: pet.coat || '-', // Νέο πεδίο
            birthdate: pet.birth_date, // Θα μπορούσε να θέλει format
            age: "1 έτους", // Αυτό κανονικά υπολογίζεται από το birthdate
            size: pet.weight_kg
        });

        // 3. Προετοιμασία Ιστορικού (Αν δεν υπάρχει, βάζουμε κενά arrays)
        if (pet.medical_history) {
            setMedicalHistory({
                vaccines: pet.medical_history.vaccines || [],
                surgeries: pet.medical_history.surgeries || [],
                exams: pet.medical_history.exams || []
            });
        }
    }
  }, []);

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb
        paths={[
          { name: "Κτηνίατρος", url: "/vet" },
          { name: "ο Ασθενής μου", url: "/vet/my-patient" },
          { name: "Κτηνιατρικός Φάκελος", url: null }
        ]}
      />
      
      <VetNavbar isPatientFound={true} />

      <div className="page-container">
        <div className="main-area medical-folder-container">
          
          <h1 className="page-title" style={{color: '#87CEEB', marginBottom: '10px'}}>Κτηνιατρικός Φάκελος</h1>

          <div className="folder-actions">
             <button className="action-btn btn-search">
                 <Search size={20} /> Νέα Αναζήτηση
             </button>
             <button className="action-btn btn-print">
                 <Printer size={20} /> Εκτύπωση Βιβλιαρίου Υγείας
             </button>
          </div>

          {/* Στοιχεία Κατοικιδίου */}
          <section>
              <SectionHeader icon={Dog} title="Στοιχεία Κατοικιδίου" />
              <InfoCard 
                  imageSrc="/assets/pets/black_dog.jpg" // Ή pet.image αν το φορτώσεις δυναμικά
                  data={petData}
                  onSave={(newData) => setPetData(newData)}
              />
          </section>

          {/* Στοιχεία Ιδιοκτήτη */}
          <section>
              <SectionHeader icon={User} title="Στοιχεία Ιδιοκτήτη" />
              <InfoCard 
                  imageSrc="/assets/avatars/konstantinos.png" // Ή foundOwner.avatar
                  data={ownerData}
                  onSave={(newData) => setOwnerData(newData)}
              />
          </section>

          {/* Εμβολιασμοί */}
          <section>
              <SectionHeader icon={Syringe} title="Εμβολιασμοί" />
              <MedicalTable 
                  columns={[
                      { label: 'Ημερομηνία Εμβολιασμού', key: 'date' },
                      { label: 'Σκεύασμα Εμβολίου', key: 'product' },
                      { label: 'Λόγος Εμβολιασμού', key: 'reason' },
                      { label: 'Όνομα Κτηνίατρου', key: 'vet' },
                      { label: 'Επόμενος Εμβολιασμός', key: 'next' },
                  ]}
                  data={medicalHistory.vaccines}
                  onAddRow={(newRow) => setMedicalHistory({...medicalHistory, vaccines: [...medicalHistory.vaccines, newRow]})}
              />
          </section>

          {/* Επεμβάσεις */}
          <section>
              <SectionHeader icon={Stethoscope} title="Επεμβάσεις" />
              <MedicalTable 
                   columns={[
                      { label: 'Ημερομηνία Επέμβασης', key: 'date' },
                      { label: 'Επέμβαση', key: 'type' },
                      { label: 'Όνομα Κτηνίατρου', key: 'vet' },
                  ]}
                  data={medicalHistory.surgeries}
                  onAddRow={(newRow) => setMedicalHistory({...medicalHistory, surgeries: [...medicalHistory.surgeries, newRow]})}
              />
          </section>

          {/* Διαγνωστικές Εξετάσεις */}
          <section>
              <SectionHeader icon={Activity} title="Διαγνωστικές Εξετάσεις" />
              <MedicalTable 
                   columns={[
                      { label: 'Ημερομηνία Εξέτασης', key: 'date' },
                      { label: 'Λόγος Εξέτασης', key: 'reason' },
                      { label: 'Όνομα Κτηνίατρου', key: 'vet' },
                      { label: 'Επόμενη Εξέταση', key: 'next' },
                  ]}
                  data={medicalHistory.exams}
                  onAddRow={(newRow) => setMedicalHistory({...medicalHistory, exams: [...medicalHistory.exams, newRow]})}
              />
          </section>

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetPetRecordPage;