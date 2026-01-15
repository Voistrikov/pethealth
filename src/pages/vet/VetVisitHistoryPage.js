import React from 'react';
import { Search } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/vet/VetNavbar'; 

const VetVisitHistory = () => {
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb 
        paths={[
            { name: "Κτηνίατρος", url: "/vet" },
            { name: "ο Ασθενής μου", url: "/vet/my-patient" },
            { name: "Ιστορικό Επισκέψεων", url: null }
        ]} 
      />
        <VetNavbar />
        <div className="page-container">
        <div className="main-area">
          <h1 className="page-title">Ιστορικό Επισκέψεων</h1>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default VetVisitHistory;