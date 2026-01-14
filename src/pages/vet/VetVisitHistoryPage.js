import React from 'react';
import { Search } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import VetNavbar from '../../components/VetNavbar'; // Το μενού που φτιάξαμε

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
      <Footer />
    </div>
  );
};

export default VetVisitHistory;