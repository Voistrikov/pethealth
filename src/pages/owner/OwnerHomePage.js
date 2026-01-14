import React from 'react';
import { ChevronLeft, ChevronRight, Info, ChevronDown } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import OwnerNavbar from '../../components/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';

// Import images
import ownerHeroImage from '../../assets/owner_hero_small.png'; 

const OwnerHomePage = () => {

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: null }]} />

      <OwnerNavbar />

      <Footer />
    </div>
  );
};

export default OwnerHomePage;