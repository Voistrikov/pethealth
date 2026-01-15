import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/vet/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';
import '../../styles/HomePages.css';

const VetFaqPage = () => {
  
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "Συχνές Ερωτήσεις", url: null }]} />
        <VetNavbar />
        <div className="page-container">
        <div className="main-area">
          <h1 className="page-title">Συχνές Ερωτήσεις</h1>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetFaqPage;