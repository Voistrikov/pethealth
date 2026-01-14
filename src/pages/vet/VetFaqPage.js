import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';
import '../../styles/HomePages.css'; // Χρησιμοποιούμε τα styles του VetPage για τα FAQs

const VetFaqPage = () => {
  
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "Συχνές Ερωτήσεις", url: null }]} />
        <VetNavbar />
      <Footer />
    </div>
  );
};

export default VetFaqPage;
