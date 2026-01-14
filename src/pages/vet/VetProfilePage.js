import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const VetProfilePage = () => {
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "το Προφίλ μου", url: null }]} />
      <VetNavbar />
      <div className="page-container">
        <div className="main-area">
          <h1 className="page-title">το Προφίλ μου</h1>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetProfilePage;