import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/owner/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const OwnerFaqPage = () => {

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "Συχνές Ερωτήσεις", url: null }]} />
      <VetNavbar />
      <Footer />
    </div>
  );
};

export default OwnerFaqPage;