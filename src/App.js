// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';

import { AuthProvider } from './components/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterVetPage from './pages/RegisterVetPage';
import RegisterOwnerPage from './pages/RegisterOwnerPage';

import VetMain from './components/vet/VetMain';
import OwnerMain from './components/OwnerMain';
import MissingPetsPage from './pages/MissingPetsPage';

import { VetPatientProvider } from './components/vet/VetPatientContext';
import VetProfilePage from './pages/vet/VetProfilePage';
import VetPatientPage from './pages/vet/VetPatientPage';
import VetPetRecord from './pages/vet/VetPetRecordPage';
import VetForms from './pages/vet/VetFormsPage';
import VetVisitHistory from './pages/vet/VetVisitHistoryPage';
import VetAppointmentsPage from './pages/vet/VetAppointmentsPage';
import VetReviewsPage from './pages/vet/VetReviewsPage';
import VetFaqPage from './pages/vet/VetFaqPage';

import OwnerProfilePage from './pages/owner/OwnerProfilePage';
import OwnerPetsPage from './pages/owner/OwnerPetsPage';
import OwnerPetRecordPage from './pages/owner/OwnerPetRecordPage';
import OwnerAppointmentsPage from './pages/owner/OwnerAppointmentsPage';
import OwnerFindVetPage from './pages/owner/OwnerFindVetPage';
import OwnerVisitHistoryPage from './pages/owner/OwnerVisitHistoryPage';
import OwnerFormsPage from './pages/owner/OwnerFormsPage';
import OwnerReviewsPage from './pages/owner/OwnerReviewsPage';
import OwnerFaqPage from './pages/owner/OwnerFaqPage';


import './App.css';

function App() {
  return (
      <Router>
        <AuthProvider>
          <VetPatientProvider>
          <ScrollToTop />
          <div className="App">
            <main style={{ minHeight: '80vh' }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/vet" element={<VetMain />} />
                <Route path="/owner" element={<OwnerMain />} />
                <Route path="/missing-pets" element={<MissingPetsPage />} />

                <Route path="/login" element={<LoginPage />} />
                <Route path="/register-vet" element={<RegisterVetPage />} />
                <Route path="/register-owner" element={<RegisterOwnerPage />} />

                <Route path="/vet/my-profile" element={<VetProfilePage />} />
                <Route path="/vet/my-patient" element={<VetPatientPage />} />
                <Route path="/vet/my-patient/pet-record" element={<VetPetRecord />} />
                <Route path="/vet/my-patient/forms" element={<VetForms />} />
                <Route path="/vet/my-patient/visit-history" element={<VetVisitHistory />} />
                <Route path="/vet/my-appointments" element={<VetAppointmentsPage />} />
                <Route path="/vet/my-reviews" element={<VetReviewsPage />} />
                <Route path="/vet/faq" element={<VetFaqPage />} />

                <Route path="/owner/my-profile" element={<OwnerProfilePage />} />
                <Route path="/owner/my-pets" element={<OwnerPetsPage />} />
                <Route path="/owner/my-pets/pet-record" element={<OwnerPetRecordPage />} />
                <Route path="/owner/my-appointments" element={<OwnerAppointmentsPage />} />
                <Route path="/owner/my-appointments/find-vet" element={<OwnerFindVetPage />} />
                <Route path="/owner/my-appointments/visit-history" element={<OwnerVisitHistoryPage />} />
                <Route path="/owner/my-forms" element={<OwnerFormsPage />} />
                <Route path="/owner/my-reviews" element={<OwnerReviewsPage />} />
                <Route path="/owner/faq" element={<OwnerFaqPage />} />
              </Routes>
            </main>
          </div>
          </VetPatientProvider>
        </AuthProvider>
      </Router>
  );
}

export default App;