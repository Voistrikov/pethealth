import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const VetAppointmentsPage = () => {

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "τα Ραντεβού μου", url: null }]} />
      <VetNavbar />
      <div className="page-container">
        <div className="main-area">
          <h1 className="page-title">τα Ραντεβού μου</h1>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetAppointmentsPage;