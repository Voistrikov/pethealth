// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';

import { AuthProvider } from './components/AuthContext';
import { VetPatientProvider } from './components/VetPatientContext';

import LoginPage from './pages/LoginPage';
import RegisterVetPage from './pages/RegisterVetPage';
import RegisterOwnerPage from './pages/RegisterOwnerPage';

import VetMain from './components/vet/VetMain';
import OwnerMain from './components/owner/OwnerMain';
import MissingPetsPage from './pages/MissingPetsPage';

import VetProfilePage from './pages/vet/VetProfilePage';
import VetPatientPage from './pages/vet/VetPatientPage';
import VetPetRecord from './pages/vet/VetPetRecordPage';
import VetForms from './pages/vet/VetFormsPage';
import VetVisitHistory from './pages/vet/VetVisitHistoryPage';
import VetAppointmentsPage from './pages/vet/VetAppointmentsPage';
import VetAppointmentDetailsPage from './pages/vet/VetAppointmentDetailsPage';
import VetReviewsPage from './pages/vet/VetReviewsPage';
import VetFaqPage from './pages/vet/VetFaqPage';

import OwnerProfilePage from './pages/owner/OwnerProfilePage';
import OwnerPetsPage from './pages/owner/OwnerPetsPage';
import OwnerAppointmentsPage from './pages/owner/OwnerAppointmentsPage';
import OwnerAppointmentDetailsPage from './pages/owner/OwnerAppointmentDetailsPage';
import OwnerBookingPage from './pages/owner/OwnerBookingPage';
import OwnerFindVetPage from './pages/owner/OwnerFindVetPage';
import OwnerVetProfile from './pages/owner/OwnerVetProfile';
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
                <Route path="/vet/my-appointments/:id" element={<VetAppointmentDetailsPage />} />
                <Route path="/vet/my-reviews" element={<VetReviewsPage />} />
                <Route path="/vet/faq" element={<VetFaqPage />} />

                <Route path="/owner/my-profile" element={<OwnerProfilePage />} />
                <Route path="/owner/my-pets" element={<OwnerPetsPage />} />
                <Route path="/owner/my-appointments" element={<OwnerAppointmentsPage />} />
                <Route path="/owner/my-appointments/${app.id}" element={<OwnerAppointmentDetailsPage />} />
                <Route path="/owner/my-appointments/book-appointment" element={<OwnerBookingPage />} />
                <Route path="/owner/my-appointments/book-appointment/:microchip" element={<OwnerBookingPage />} />
                <Route path="/owner/my-appointments/find-vet" element={<OwnerFindVetPage />} />
                <Route path="/owner/my-appointments/find-vet/:id" element={<OwnerVetProfile />} />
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